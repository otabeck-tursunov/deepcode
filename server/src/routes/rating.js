import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { buildRating, lastWeekSummary } from "../services/rating.js";
import { syncAssignmentPoints } from "../services/assignments.js";

export const ratingRouter = Router();
const schema = z.object({
  davr: z.enum(["hafta", "oy", "umumiy"]).default("hafta"),
  guruh: z.string().default("hamma"),
  sahifa: z.coerce.number().int().min(0).default(0),
});

// Reyting faqat tizimga kirganlarga ochiq
ratingRouter.get("/", requireAuth, async (req, res) => {
  const p = schema.safeParse(req.query);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  let groupId = null;
  if (p.data.guruh !== "hamma") {
    groupId = Number(p.data.guruh) || 0;
    const m = await query("select 1 from group_members where group_id = $1 and user_id = $2", [groupId, req.user.id]);
    if (!m.rowCount) return res.status(404).json({ error: "Topilmadi" });
  }
  if (groupId) await syncAssignmentPoints(groupId);   // muddatida bajarilgan vazifalar uchun ball
  const data = await buildRating({ davr: p.data.davr, groupId, page: p.data.sahifa, meId: req.user.id });
  const lastWeek = p.data.davr === "hafta" ? await lastWeekSummary(groupId) : null;
  res.json({ ...data, lastWeek });
});
