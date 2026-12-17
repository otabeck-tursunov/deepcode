import { Server } from "socket.io";
import { z } from "zod";
import { query } from "../db/pool.js";
import { userFromRequest } from "../services/auth.js";
import { createRoom, getRoom, activeRoomOf, bindUser, startRoomJanitor } from "../services/liveRegistry.js";
import { config } from "../config.js";

// Kichik tezlik cheklovi: kalit → [vaqtlar]
const hits = new Map();
function tooMany(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  return arr.length > max;
}

const createSchema = z.object({ quizSlug: z.string().max(60), mode: z.enum(["duel", "class"]), groupId: z.number().int().optional() });
const joinSchema = z.object({ code: z.string().trim().min(4).max(8) });
const answerSchema = z.object({ questionId: z.string().max(60), choice: z.number().int().nullable() });

export function attachLive(httpServer) {
  const io = new Server(httpServer, { cors: config.isProd ? undefined : { origin: config.appOrigin, credentials: true } });

  // Socket.IO ham httpOnly cookie bilan taniydi
  io.use(async (socket, next) => {
    try {
      const user = await userFromRequest({ headers: socket.handshake.headers });
      if (!user) return next(new Error("unauthorized"));
      socket.data.user = user;
      next();
    } catch (e) { next(e); }
  });

  const sendState = (room, socket) => socket.emit("room:state", room.stateFor(socket.data.user.id));
  const reply = (ack, payload) => typeof ack === "function" && ack(payload);

  function enter(room, socket) {
    const user = socket.data.user;
    const r = room.join(user, socket.id);
    if (r.error) return r;
    for (const old of r.replaced) {
      if (old !== socket.id) { io.to(old).emit("room:replaced"); io.sockets.sockets.get(old)?.leave(room.code); }
    }
    socket.join(room.code);
    socket.data.code = room.code;
    bindUser(user.id, room.code);
    sendState(room, socket);
    // boshqalarga o'yinchilar ro'yxati yangilanadi
    for (const p of room.players.values()) if (p.userId !== user.id) for (const id of p.sockets) io.to(id).emit("room:state", room.stateFor(p.userId));
    for (const id of room.host.sockets) if (id !== socket.id) io.to(id).emit("room:state", room.stateFor(room.host.userId));
    return r;
  }

  io.on("connection", (socket) => {
    const user = socket.data.user;

    socket.on("room:create", async (data, ack) => {
      const p = createSchema.safeParse(data);
      if (!p.success) return reply(ack, { error: "Noto'g'ri so'rov" });
      if (tooMany(`create:${user.id}`, 5, 60_000)) return reply(ack, { error: "Juda ko'p urinish" });
      const existing = activeRoomOf(user.id);
      if (existing) return reply(ack, { error: "Avval joriy xonani tugating", code: existing.code });
      let group = null;
      if (p.data.mode === "class") {
        if (!["teacher", "admin"].includes(user.role)) return reply(ack, { error: "Sinf quizini faqat ustoz ocha oladi" });
        const g = (await query("select id, name, teacher_id from groups where id = $1 and archived_at is null", [p.data.groupId ?? 0])).rows[0];
        if (!g || (g.teacher_id !== user.id && user.role !== "admin")) return reply(ack, { error: "Guruh topilmadi" });
        group = g;
      }
      const { room, error } = createRoom({ io, quizSlug: p.data.quizSlug, mode: p.data.mode, host: user, group });
      if (error) return reply(ack, { error });
      const r = enter(room, socket);
      if (r.error) return reply(ack, { error: r.error });
      reply(ack, { code: room.code });
    });

    socket.on("room:join", async (data, ack) => {
      const p = joinSchema.safeParse(data);
      if (!p.success) return reply(ack, { error: "Kod noto'g'ri" });
      if (tooMany(`join:${user.id}`, 10, 60_000)) return reply(ack, { error: "Juda ko'p urinish. Bir daqiqa kuting." });
      const room = getRoom(p.data.code);
      if (!room || room.status === "finished" && !room.players.has(user.id) && room.host.userId !== user.id) return reply(ack, { error: "Xona topilmadi" });
      // Sinfda faqat guruh a'zolari qatnashadi: ball guruh reytingiga tushadi
      if (room.mode === "class" && user.id !== room.host.userId && !room.players.has(user.id)) {
        const m = await query("select 1 from group_members where group_id = $1 and user_id = $2", [room.group.id, user.id]);
        if (!m.rowCount) return reply(ack, { error: "Bu sinf quizi guruh a'zolari uchun" });
      }
      const r = enter(room, socket);
      if (r.error) return reply(ack, { error: r.error });
      reply(ack, { ok: true });
    });

    const mine = () => getRoom(socket.data.code || "");
    socket.on("room:start", (_d, ack) => { const room = mine(); if (!room) return reply(ack, { error: "Xona yo'q" }); const e = room.start(user.id); if (e) return reply(ack, { error: e }); reply(ack, { ok: true }); });
    socket.on("room:next", (_d, ack) => { const room = mine(); if (!room) return reply(ack, { error: "Xona yo'q" }); const e = room.next(user.id); if (e) return reply(ack, { error: e }); reply(ack, { ok: true }); });
    socket.on("answer:submit", (data, ack) => {
      const room = mine(); const p = answerSchema.safeParse(data);
      if (!room || !p.success) return reply(ack, { error: "Noto'g'ri so'rov" });
      const e = room.submit(user.id, p.data.questionId, p.data.choice);
      reply(ack, e ? { error: e } : { ok: true });
    });
    socket.on("room:leave", (_d, ack) => {
      const room = mine();
      if (room && room.status === "lobby" && room.host.userId !== user.id) { room.players.delete(user.id); socket.leave(room.code); socket.data.code = null; }
      reply(ack, { ok: true });
    });

    socket.on("disconnect", () => {
      const room = mine();
      if (!room) return;
      room.disconnect(user.id, socket.id);
      if (room.status === "lobby") for (const p of room.players.values()) for (const id of p.sockets) io.to(id).emit("room:state", room.stateFor(p.userId));
    });
  });

  startRoomJanitor();
  return io;
}
