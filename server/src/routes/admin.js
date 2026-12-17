import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, (req, res, next) => (req.user.role === "admin" ? next() : res.status(403).json({ error: "Faqat admin uchun" })));

const byName = async (req, res, fn) => {
  const { rows } = await query("select id from users where username = $1", [req.params.username.toLowerCase()]);
  if (!rows[0]) return res.status(404).json({ error: "Topilmadi" });
  await fn(rows[0].id);
  res.json({ ok: true });
};

adminRouter.post("/users/:username/role", (req, res) => {
  const p = z.enum(["learner", "teacher", "admin"]).safeParse(req.body?.role);
  if (!p.success) return res.status(400).json({ error: "Rol noto'g'ri" });
  return byName(req, res, (id) => query("update users set role = $1 where id = $2", [p.data, id]));
});
adminRouter.post("/users/:username/hidden", (req, res) =>
  byName(req, res, (id) => query("update users set hidden_from_rating = $1 where id = $2", [!!req.body?.hidden, id])));
// Nomaqbul rasm yoki bio'ni olib tashlash
adminRouter.post("/users/:username/clear-profile", (req, res) =>
  byName(req, res, (id) => query("update users set avatar = null, avatar_mime = null, avatar_version = 0, bio = null where id = $1", [id])));
adminRouter.post("/users/:username/rename", (req, res) => {
  const p = z.string().trim().min(1).max(40).safeParse(req.body?.name);
  if (!p.success) return res.status(400).json({ error: "Ism noto'g'ri" });
  return byName(req, res, (id) => query("update users set name = $1 where id = $2", [p.data, id]));
});

// Medium/Hard masalada ikki odamning kodi bir xil bo'lsa — qaror odamniki, ball avtomatik olinmaydi
adminRouter.get("/similar", async (_req, res) => {
  const { rows } = await query(
    `select s.problem_slug, s.code_hash, array_agg(distinct u.username order by u.username) as users
       from submissions s join users u on u.id = s.user_id
      where s.code_hash is not null and s.status = 'accepted'
      group by s.problem_slug, s.code_hash having count(distinct s.user_id) > 1
      order by s.problem_slug`);
  res.json({ groups: rows });
});
