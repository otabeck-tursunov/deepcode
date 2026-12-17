import { Router } from "express";
import { requireAuth } from "../services/auth.js";
import { getRoom, liveQuizzes } from "../services/liveRegistry.js";
import { query } from "../db/pool.js";

export const liveRouter = Router();

liveRouter.get("/quizzes", requireAuth, (_req, res) => res.json({ quizzes: liveQuizzes() }));

// Havola sahifasi uchun: xona bor-yo'qligi
liveRouter.get("/rooms/:code", requireAuth, (req, res) => {
  const r = getRoom(req.params.code);
  if (!r || r.status === "finished") return res.status(404).json({ error: "Xona topilmadi yoki tugagan" });
  res.json({ mode: r.mode, status: r.status, title: r.quiz.title, hostName: r.host.name });
});

// Ustozning guruhlari (sinf quizi uchun tanlash)
liveRouter.get("/groups", requireAuth, async (req, res) => {
  if (!["teacher", "admin"].includes(req.user.role)) return res.json({ groups: [] });
  const { rows } = await query("select id, name from groups where teacher_id = $1 and archived_at is null order by id", [req.user.id]);
  res.json({ groups: rows });
});
