import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { loadContent } from "../services/content.js";
import { titlesFor } from "../services/rating.js";
import { periodStarts } from "../services/rating.js";
import { streaks, tashkentDay, addDays } from "../services/streak.js";

export const usersRouter = Router();
const OK = "(status = 'accepted' or (status = 'pending' and browser_status = 'accepted'))";

const ACTIVITY_SQL = `
with tries as (
  select (created_at at time zone 'Asia/Tashkent')::date as day, problem_slug, count(*) as n
  from submissions where user_id = $1 group by 1, 2
), solved as (
  select (min(created_at) at time zone 'Asia/Tashkent')::date as day, problem_slug
  from submissions where user_id = $1 and (status = 'accepted' or (status = 'pending' and browser_status = 'accepted')) group by problem_slug
), parts as (
  select day, sum(least(n, 3))::int as tries, 0 as solved, 0 as cards, 0 as quizzes from tries group by day
  union all select day, 0, count(*)::int, 0, 0 from solved group by day
  union all select (reviewed_at at time zone 'Asia/Tashkent')::date, 0, 0, count(*)::int, 0 from card_reviews where user_id = $1 group by 1
  union all select (finished_at at time zone 'Asia/Tashkent')::date, 0, 0, 0, count(*)::int from quiz_results where user_id = $1 and finished_at is not null group by 1
)
select day::text, sum(solved)::int as solved, sum(cards)::int as cards, sum(quizzes)::int as quizzes,
       (sum(tries) + sum(cards) / 5 + sum(quizzes) * 2)::int as actions
from parts where day >= $2::date group by day order by day`;

// Ommaviy profil: hamma kirganlar ko'radi. Kod, urinishlar, xatolar va vazifalar ko'rinmaydi.
async function target(req, res, next) {
  const { rows } = await query("select id, name, username, bio, avatar_version from users where username = $1", [req.params.username.toLowerCase()]);
  if (!rows[0]) return res.status(404).json({ error: "Topilmadi" });
  req.target = rows[0];
  req.isSelf = rows[0].id === req.user.id;
  next();
}

// Rasm faqat tizimga kirganlarga beriladi; turi serverda tekshirilgan
usersRouter.get("/:username/avatar", requireAuth, async (req, res) => {
  const { rows } = await query("select avatar, avatar_mime from users where username = $1", [req.params.username.toLowerCase()]);
  if (!rows[0]?.avatar) return res.status(404).end();
  res.set({ "Content-Type": rows[0].avatar_mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400", "Content-Security-Policy": "default-src 'none'" }).send(rows[0].avatar);
});

usersRouter.get("/:username", requireAuth, target, async (req, res) => {
  const { problems, steps, tags } = loadContent();
  const { rows } = await query("select problem_slug, language from submissions where user_id = $1 and " + OK + " group by 1, 2", [req.target.id]);
  const solvedSet = new Set(rows.map((r) => r.problem_slug));
  const count = (f) => ({ solved: problems.filter((p) => f(p) && solvedSet.has(p.slug)).length, total: problems.filter(f).length });
  const { total, title } = (await titlesFor([req.target.id])).get(req.target.id);
  const out = {
    name: req.target.name, username: req.target.username, isSelf: req.isSelf, title, bio: req.target.bio ?? "", avatarV: req.target.avatar_version,
    solved: { all: count(() => true), easy: count((p) => p.difficulty === "easy"), medium: count((p) => p.difficulty === "medium"), hard: count((p) => p.difficulty === "hard") },
    wins: (await query("select count(*)::int n from quiz_results r join quiz_sessions s on s.id = r.session_id where r.user_id = $1 and s.mode = 'duel' and r.place = 1 and (select count(*) from quiz_results x where x.session_id = s.id) > 1", [req.target.id])).rows[0].n,
  };
  if (req.isSelf) {
    const week = (await periodStarts()).week;
    const w = await query("select coalesce(sum(points),0)::int as n from point_events where user_id = $1 and voided_at is null and group_id is null and created_at >= $2", [req.target.id, week]);
    Object.assign(out, {
      totalPoints: total, weekPoints: w.rows[0].n,
      byLanguage: { python: new Set(rows.filter((r) => r.language === "python").map((r) => r.problem_slug)).size, javascript: new Set(rows.filter((r) => r.language === "javascript").map((r) => r.problem_slug)).size },
      bySteps: steps.map((s) => ({ id: s.id, title: s.title, ...count((p) => p.step === s.id) })),
      byTags: tags.map((t) => ({ id: t.id, title: t.title, ...count((p) => p.tags.includes(t.id)) })).filter((t) => t.total),
    });
  }
  res.json(out);
});

usersRouter.get("/:username/activity", requireAuth, target, async (req, res) => {
  const today = tashkentDay();
  const from = addDays(today, -364);
  const { rows } = await query(ACTIVITY_SQL, [req.target.id, from]);
  const total = rows.reduce((a, r) => a + r.actions, 0);
  const st = streaks(rows, today);
  res.json({ days: rows, today, from, total, activeDays: rows.filter((r) => r.actions > 0).length, currentStreak: st.current, longestStreak: st.longest });
});
