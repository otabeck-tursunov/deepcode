import { Router } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { query } from "../db/pool.js";
import { setSession, clearSession, requireAuth, publicUser } from "../services/auth.js";
import { rateLimit } from "../services/rateLimit.js";
import { toLogin } from "../services/translit.js";
import { joinByCode } from "./groups.js";
import { parseAvatar } from "../services/avatar.js";

export const authRouter = Router();

async function withGroups(u) {
  const { rows } = await query("select g.id, g.name from groups g join group_members m on m.group_id = g.id where m.user_id = $1 and g.archived_at is null order by m.joined_at", [u.id]);
  return { ...publicUser(u), groups: rows };
}

const registerLimit = rateLimit({ windowMs: 3600_000, max: 60 });
const loginLimit = rateLimit({ windowMs: 60_000, max: 10, key: (req) => `${req.ip}:${String(req.body?.username || "").toLowerCase()}` });

const registerSchema = z.object({
  name: z.string().trim().min(1).max(40),
  password: z.string().min(8, "Parol kamida 8 belgi bo'lsin").max(200),
  username: z.string().trim().min(2).max(24).optional(),
  joinCode: z.string().max(12).optional(),
});

async function freeLogin(base) {
  for (let i = 1; i < 1000; i++) {
    const candidate = i === 1 ? base : base + i;
    const { rowCount } = await query("select 1 from users where username = $1", [candidate]);
    if (!rowCount) return candidate;
  }
  return base + Date.now();
}

authRouter.post("/register", registerLimit, async (req, res) => {
  const p = registerSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const username = await freeLogin(toLogin(p.data.username || p.data.name));
  const hash = await bcrypt.hash(p.data.password, 10);
  const { rows } = await query("insert into users (name, username, password_hash) values ($1,$2,$3) returning *", [p.data.name, username, hash]);
  setSession(res, rows[0]);
  if (p.data.joinCode) await joinByCode(rows[0].id, p.data.joinCode);
  res.status(201).json({ user: await withGroups(rows[0]) });
});

authRouter.post("/login", loginLimit, async (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase();
  const { rows } = await query("select * from users where username = $1", [username]);
  const u = rows[0];
  if (!u?.password_hash || !(await bcrypt.compare(String(req.body?.password || ""), u.password_hash)))
    return res.status(401).json({ error: "Login yoki parol noto'g'ri" });
  setSession(res, u);
  res.json({ user: await withGroups(u) });
});

authRouter.post("/logout", (_req, res) => { clearSession(res); res.json({ ok: true }); });

authRouter.get("/me", async (req, res, next) => {
  const { userFromRequest } = await import("../services/auth.js");
  try { const u = await userFromRequest(req); res.json({ user: u ? await withGroups(u) : null }); } catch (e) { next(e); }
});

const EXPERIENCE_STEP = { noldan: "asoslar", biroz: "shart", erkin: "royxat" };
authRouter.post("/onboarding", requireAuth, async (req, res) => {
  const p = z.object({ language: z.enum(["python", "javascript"]), experience: z.enum(["noldan", "biroz", "erkin"]) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri javob" });
  const step = EXPERIENCE_STEP[p.data.experience];
  const { rows } = await query("update users set language=$1, start_step=$2 where id=$3 returning *", [p.data.language, step, req.user.id]);
  res.json({ user: publicUser(rows[0]) });
});

authRouter.post("/settings", requireAuth, async (req, res) => {
  const p = z.object({ hidden: z.boolean().optional(), notify: z.boolean().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const { rows } = await query("update users set hidden_from_rating = coalesce($1, hidden_from_rating), notify = coalesce($2, notify) where id = $3 returning *", [p.data.hidden ?? null, p.data.notify ?? null, req.user.id]);
  res.json({ user: await withGroups(rows[0]) });
});

// Profil: qisqa bio va rasm (null yuborilsa, o'chiriladi). Rasm klientda 256 px ga kichraytiriladi.
authRouter.post("/profile", requireAuth, async (req, res) => {
  const p = z.object({ bio: z.string().trim().max(160, "Bio 160 belgidan oshmasin").nullable().optional(), avatar: z.string().max(200_000).nullable().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const sets = [], vals = [];
  if ("bio" in p.data) { vals.push(p.data.bio || null); sets.push(`bio = $${vals.length}`); }
  if ("avatar" in p.data) {
    if (p.data.avatar === null) sets.push("avatar = null, avatar_mime = null, avatar_version = 0");
    else {
      const a = parseAvatar(p.data.avatar);
      if (a.error) return res.status(400).json({ error: a.error });
      vals.push(a.buffer); sets.push(`avatar = $${vals.length}`);
      vals.push(a.mime); sets.push(`avatar_mime = $${vals.length}`);
      sets.push("avatar_version = avatar_version + 1");
    }
  }
  if (!sets.length) return res.json({ user: await withGroups(req.user) });
  vals.push(req.user.id);
  const { rows } = await query(`update users set ${sets.join(", ")} where id = $${vals.length} returning *`, vals);
  res.json({ user: await withGroups(rows[0]) });
});

authRouter.post("/password", requireAuth, async (req, res) => {
  const p = z.object({ password: z.string().min(8, "Parol kamida 8 belgi bo'lsin").max(200) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const { rows } = await query("update users set password_hash=$1, token_version=token_version+1 where id=$2 returning *", [await bcrypt.hash(p.data.password, 10), req.user.id]);
  setSession(res, rows[0]); // eski kirishlar bekor, joriy yangilanadi
  res.json({ ok: true });
});

authRouter.delete("/me", requireAuth, async (req, res) => {
  await query("delete from users where id = $1", [req.user.id]);
  clearSession(res);
  res.json({ ok: true });
});
