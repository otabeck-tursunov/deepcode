import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { cardView } from "../services/content.js";
import { cardQueue } from "../services/progress.js";
import { review } from "../services/fsrs.js";
import { dayStart, nextDayStart } from "../services/dates.js";

export const cardsRouter = Router();

export async function queueSummary(user) {
  const q = await cardQueue(user);
  const done = (await query("select count(*)::int as n from card_reviews where user_id = $1 and reviewed_at >= $2 and reviewed_at < $3", [user.id, dayStart(q.day), nextDayStart(q.day)])).rows[0].n;
  return { ...q, reviewedToday: done, remaining: q.due.length + q.fresh.length };
}

cardsRouter.get("/today", requireAuth, async (req, res) => {
  const q = await queueSummary(req.user);
  const view = (id, state) => { const c = cardView(id); return c && { ...c, state }; };
  const cards = [...q.due.map((id) => view(id, "review")), ...q.fresh.map((id) => view(id, "new"))].filter(Boolean);
  res.json({ cards, counts: { due: q.due.length, new: q.fresh.length, reviewedToday: q.reviewedToday, remaining: q.remaining, newLimitLeft: q.room } });
});

// Bugungi navbat tugasa, 5 ball (kuniga bir marta)
async function awardQueueDone(user, summary) {
  if (summary.remaining > 0 || summary.reviewedToday < 1) return 0;
  const r = await query("insert into point_events (user_id, group_id, source, ref, points) values ($1, null, 'cards_done', $2, 5) on conflict (user_id, source, ref) where voided_at is null do nothing returning id", [user.id, summary.day]);
  return r.rowCount ? 5 : 0;
}

cardsRouter.post("/:id/review", requireAuth, async (req, res) => {
  const p = z.object({ rating: z.union([z.literal(1), z.literal(2), z.literal(3)]) }).safeParse(req.body);
  const id = decodeURIComponent(req.params.id);
  if (!p.success || !cardView(id)) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const cur = (await query("select fsrs from card_states where user_id = $1 and card_id = $2", [req.user.id, id])).rows[0];
  const next = review(cur?.fsrs, p.data.rating);
  await query(
    `insert into card_states (user_id, card_id, due, fsrs) values ($1,$2,$3,$4)
     on conflict (user_id, card_id) do update set due = excluded.due, fsrs = excluded.fsrs, updated_at = now()`,
    [req.user.id, id, next.due, JSON.stringify(next)]);
  await query("insert into card_reviews (user_id, card_id, rating) values ($1,$2,$3)", [req.user.id, id, p.data.rating]);
  const summary = await queueSummary(req.user);
  const bonus = await awardQueueDone(req.user, summary);
  res.json({ due: next.due, sameDay: next.due < nextDayStart(summary.day), remaining: summary.remaining, bonus });
});
