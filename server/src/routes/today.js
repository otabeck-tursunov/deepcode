import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { loadContent } from "../services/content.js";
import { pathFor, solvedSlugs } from "../services/progress.js";
import { queueSummary } from "./cards.js";
import { dailyState } from "./quiz.js";
import { dayStart, nextDayStart, tashkentDay, addDays } from "../services/dates.js";
import { streaks } from "../services/streak.js";
import { syncAssignmentPoints, userAssignments } from "../services/assignments.js";

export const todayRouter = Router();

todayRouter.get("/", requireAuth, async (req, res) => {
  const user = req.user;
  const day = tashkentDay();
  const language = user.language || "python";
  const { problems, stepIndex } = loadContent();

  const [path, cards, quiz, solvedAny] = await Promise.all([pathFor(user, language), queueSummary(user), dailyState(user, day), solvedSlugs(user.id)]);

  // Yo'ldagi keyingi bitta masala (tanlangan til bo'yicha)
  const solvedLang = await solvedSlugs(user.id, language);
  const startIdx = path.currentIndex;
  const next = problems.find((p) => stepIndex[p.step] >= startIdx && !solvedLang.has(p.slug)) || problems.find((p) => !solvedLang.has(p.slug));
  const solvedToday = (await query(
    `select count(*)::int as n from (select problem_slug, min(created_at) m from submissions where user_id = $1 and (status = 'accepted' or (status = 'pending' and browser_status = 'accepted')) group by problem_slug) x where m >= $2 and m < $3`,
    [user.id, dayStart(day), nextDayStart(day)])).rows[0].n;

  const cardsDone = cards.remaining === 0;
  const problemDone = solvedToday > 0 || !next;
  const quizDone = quiz.done;

  const act = (await query(
    `select day::text, solved, cards, quizzes from (
       select (min(created_at) at time zone 'Asia/Tashkent')::date as day, 1 as solved, 0 as cards, 0 as quizzes from submissions where user_id = $1 and (status = 'accepted' or (status = 'pending' and browser_status = 'accepted')) group by problem_slug
       union all select (reviewed_at at time zone 'Asia/Tashkent')::date, 0, 1, 0 from card_reviews where user_id = $1
       union all select (finished_at at time zone 'Asia/Tashkent')::date, 0, 0, 1 from quiz_results where user_id = $1 and finished_at is not null) t where day >= $2::date`,
    [user.id, addDays(day, -400)])).rows;
  const perDay = new Map();
  for (const r of act) { const d = perDay.get(r.day) || { day: r.day, solved: 0, cards: 0, quizzes: 0 }; d.solved += r.solved; d.cards += r.cards; d.quizzes += r.quizzes; perDay.set(r.day, d); }

  const assignments = await userAssignments(user.id);
  const myGroups = (await query("select group_id from group_members where user_id = $1", [user.id])).rows;
  for (const g of myGroups) await syncAssignmentPoints(g.group_id);

  res.json({
    assignments,
    date: day, language,
    cards: { due: cards.due.length, new: cards.fresh.length, remaining: cards.remaining, reviewedToday: cards.reviewedToday, done: cardsDone },
    problem: next ? { slug: next.slug, title: next.title, difficulty: next.difficulty, done: problemDone } : { done: true },
    quiz: { done: quizDone, answered: quiz.answered.length, total: quiz.questions.length, correct: quiz.correctCount },
    complete: cardsDone && problemDone && quizDone,
    streak: streaks([...perDay.values()], day).current,
    currentStep: path.steps[path.currentIndex] ? { id: path.steps[path.currentIndex].id, title: path.steps[path.currentIndex].title } : null,
    hasLanguage: !!user.language,
    solvedAny: solvedAny.size,
  });
});
