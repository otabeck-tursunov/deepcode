import { Router } from "express";
import { z } from "zod";
import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { titleFor } from "../services/points.js";
import { loadContent } from "../services/content.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, (req, res, next) => (req.user.role === "admin" ? next() : res.status(403).json({ error: "Faqat admin uchun" })));

const ACTIVITY = `greatest(
  (select max(created_at) from submissions s where s.user_id = u.id),
  (select max(reviewed_at) from card_reviews r where r.user_id = u.id),
  (select max(finished_at) from quiz_results q where q.user_id = u.id))`;

// Umumiy ko'rsatkichlar
adminRouter.get("/stats", async (_req, res) => {
  const one = async (sql) => (await query(sql)).rows[0];
  const users = await one(`select count(*)::int total,
      count(*) filter (where role = 'teacher')::int teachers, count(*) filter (where role = 'admin')::int admins,
      count(*) filter (where created_at > now() - interval '7 days')::int new7,
      count(*) filter (where telegram_id is not null)::int telegram,
      count(*) filter (where hidden_from_rating)::int hidden from users`);
  const active = await one(`select count(distinct user_id)::int n from (
      select user_id from submissions where created_at > now() - interval '7 days'
      union select user_id from card_reviews where reviewed_at > now() - interval '7 days'
      union select user_id from quiz_results where finished_at > now() - interval '7 days') t`);
  const work = await one(`select (select count(*)::int from submissions) submissions,
      (select count(*)::int from submissions where status = 'pending') pending,
      (select count(*)::int from groups where archived_at is null) groups,
      (select count(*)::int from assignments) assignments,
      (select count(*)::int from quiz_sessions where finished_at is not null) quizzes`);
  res.json({ users: { ...users, active7: active.n }, ...work });
});

const listSchema = z.object({ q: z.string().trim().max(60).default(""), role: z.enum(["", "learner", "teacher", "admin"]).default(""), page: z.coerce.number().int().min(0).default(0) });

// Foydalanuvchilar: qidirish (ism yoki login) va rol bo'yicha, 30 tadan
adminRouter.get("/users", async (req, res) => {
  const p = listSchema.safeParse(req.query);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const { q, role, page } = p.data;
  const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const where = "($1 = '' or u.name ilike $2 or u.username ilike $2) and ($3 = '' or u.role = $3)";
  const total = (await query(`select count(*)::int n from users u where ${where}`, [q, like, role])).rows[0].n;
  const { rows } = await query(
    `select u.id, u.name, u.username, u.role, u.hidden_from_rating, u.avatar_version, u.created_at, u.telegram_id is not null as has_telegram, u.password_hash is not null as has_password,
            ${ACTIVITY} as last_active, coalesce((select sum(points)::int from point_events p where p.user_id = u.id and p.voided_at is null and p.group_id is null), 0) as points
       from users u where ${where} order by u.created_at desc, u.id desc limit 30 offset $4`, [q, like, role, page * 30]);
  res.json({
    total, page, pageSize: 30,
    users: rows.map((r) => ({ id: r.id, name: r.name, username: r.username, role: r.role, hidden: r.hidden_from_rating, avatarV: r.avatar_version, createdAt: r.created_at, lastActive: r.last_active, hasTelegram: r.has_telegram, hasPassword: r.has_password, points: r.points, title: titleFor(r.points) })),
  });
});

const target = async (req, res, fn) => {
  const { rows } = await query("select id, role from users where username = $1", [req.params.username.toLowerCase()]);
  if (!rows[0]) return res.status(404).json({ error: "Topilmadi" });
  const out = await fn(rows[0]);
  if (out?.error) return res.status(out.status || 400).json({ error: out.error });
  res.json({ ok: true, ...(out || {}) });
};

adminRouter.post("/users/:username/role", (req, res) => {
  const p = z.enum(["learner", "teacher", "admin"]).safeParse(req.body?.role);
  if (!p.success) return res.status(400).json({ error: "Rol noto'g'ri" });
  return target(req, res, async (u) => {
    // Oxirgi adminni tushirib bo'lmaydi: tizim boshqaruvsiz qolmasin
    if (u.role === "admin" && p.data !== "admin" && (await query("select count(*)::int n from users where role = 'admin'")).rows[0].n <= 1)
      return { error: "Oxirgi adminning rolini o'zgartirib bo'lmaydi" };
    await query("update users set role = $1 where id = $2", [p.data, u.id]);
    console.log(`Admin ${req.user.username}: ${req.params.username} roli → ${p.data}`);
  });
});

adminRouter.post("/users/:username/hidden", (req, res) =>
  target(req, res, (u) => query("update users set hidden_from_rating = $1 where id = $2", [!!req.body?.hidden, u.id]).then(() => {})));

adminRouter.post("/users/:username/rename", (req, res) => {
  const p = z.string().trim().min(1).max(40).safeParse(req.body?.name);
  if (!p.success) return res.status(400).json({ error: "Ism noto'g'ri" });
  return target(req, res, (u) => query("update users set name = $1 where id = $2", [p.data, u.id]).then(() => {}));
});

// Nomaqbul rasm yoki bio'ni olib tashlash
adminRouter.post("/users/:username/clear-profile", (req, res) =>
  target(req, res, (u) => query("update users set avatar = null, avatar_mime = null, avatar_version = 0, bio = null where id = $1", [u.id]).then(() => {})));

// Yordam: parolini unutgan foydalanuvchiga vaqtincha parol (bir marta ko'rsatiladi, eski kirishlar bekor)
adminRouter.post("/users/:username/temp-password", (req, res) =>
  target(req, res, async (u) => {
    const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    const password = Array.from(crypto.randomBytes(10), (b) => alphabet[b % alphabet.length]).join("");
    await query("update users set password_hash = $1, token_version = token_version + 1 where id = $2", [await bcrypt.hash(password, 10), u.id]);
    console.log(`Admin ${req.user.username}: ${req.params.username} uchun vaqtincha parol berildi`);
    return { password };
  }));

// Medium/Hard masalada ikki odamning kodi bir xil bo'lsa — qaror odamniki, ball avtomatik olinmaydi
adminRouter.get("/similar", async (_req, res) => {
  const { rows } = await query(
    `select s.problem_slug, s.code_hash, array_agg(distinct u.username order by u.username) as users
       from submissions s join users u on u.id = s.user_id
      where s.code_hash is not null and s.status = 'accepted'
      group by s.problem_slug, s.code_hash having count(distinct s.user_id) > 1
      order by s.problem_slug`);
  res.json({ groups: rows.map((r) => ({ problem: r.problem_slug, title: loadContent().bySlug.get(r.problem_slug)?.title ?? r.problem_slug, users: r.users })) });
});
