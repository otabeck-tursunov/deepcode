import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { rateLimit } from "../services/rateLimit.js";
import { loadContent } from "../services/content.js";
import { drainQueue, judgeEnabled } from "../services/judging.js";

export const submissionsRouter = Router();
const limit = rateLimit({ windowMs: 60_000, max: 10, key: (req) => `u${req.user?.id ?? req.ip}`, message: "Juda tez yuboryapsiz. Bir daqiqa kuting." });

const schema = z.object({
  problemSlug: z.string().max(80),
  language: z.enum(["python", "javascript"]),
  code: z.string().max(20_000, "Kod 20 KB dan oshmasin"),
  browserStatus: z.enum(["accepted", "wrong_answer", "runtime_error", "time_limit", "memory_limit"]),
});

// Kod brauzer natijasi bilan saqlanadi, status 'pending'. judge tasdiqlagach status o'zgaradi va ball tushadi.
submissionsRouter.post("/", requireAuth, limit, async (req, res) => {
  const p = schema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  if (!loadContent().bySlug.has(p.data.problemSlug)) return res.status(404).json({ error: "Masala topilmadi" });
  const { rows } = await query(
    "insert into submissions (user_id, problem_slug, language, code, browser_status) values ($1,$2,$3,$4,$5) returning id, status, browser_status, created_at",
    [req.user.id, p.data.problemSlug, p.data.language, p.data.code, p.data.browserStatus]);
  res.status(201).json({ submission: rows[0], judging: judgeEnabled() });
  drainQueue(); // javobdan keyin: navbatni ishga tushiradi
});

submissionsRouter.get("/:id", requireAuth, async (req, res) => {
  const { rows } = await query("select id, problem_slug, language, browser_status, status, detail, created_at from submissions where id = $1 and user_id = $2", [Number(req.params.id) || 0, req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: "Topilmadi" });
  res.json({ submission: rows[0] });
});
