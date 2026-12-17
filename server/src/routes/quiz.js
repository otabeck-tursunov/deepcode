import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { loadContent, publicQuestion } from "../services/content.js";
import { tashkentDay, seededShuffle } from "../services/dates.js";
import { wrongToCards } from "../services/quizzes.js";

export const quizRouter = Router();
export const DAILY_COUNT = 5;

// Hamma uchun bir xil 5 ta savol (sanaga bog'liq)
export function dailyQuestions(day) {
  const ids = loadContent().questions.map((q) => q.id).sort();
  return seededShuffle(ids, day).slice(0, DAILY_COUNT).map((id) => loadContent().questionById.get(id));
}

async function dailySession(user, day) {
  await query("insert into quiz_sessions (quiz_slug, mode, host_id, quiz_date, started_at) values ('daily','daily',$1,$2, now()) on conflict do nothing", [user.id, day]);
  return (await query("select * from quiz_sessions where mode = 'daily' and host_id = $1 and quiz_date = $2", [user.id, day])).rows[0];
}

export async function dailyState(user, day = tashkentDay()) {
  const questions = dailyQuestions(day);
  const s = (await query("select * from quiz_sessions where mode = 'daily' and host_id = $1 and quiz_date = $2", [user.id, day])).rows[0];
  const answers = s ? (await query("select question_id, choice, is_correct from quiz_answers where session_id = $1 and user_id = $2", [s.id, user.id])).rows : [];
  const byQ = new Map(answers.map((a) => [a.question_id, a]));
  const answered = questions.filter((q) => byQ.has(q.id)).map((q) => ({ questionId: q.id, choice: byQ.get(q.id).choice, correct: byQ.get(q.id).is_correct, correctIndex: q.correct, explanation: q.explanation ?? "" }));
  return { date: day, questions, answered, done: answered.length >= questions.length, correctCount: answered.filter((a) => a.correct).length };
}

// To'g'ri variant javobda yo'q: faqat javob berilgach ochiladi
quizRouter.get("/daily", requireAuth, async (req, res) => {
  const st = await dailyState(req.user);
  res.json({ date: st.date, total: st.questions.length, questions: st.questions.map(publicQuestion), answered: st.answered, done: st.done, correctCount: st.correctCount });
});

quizRouter.post("/daily/answer", requireAuth, async (req, res) => {
  const p = z.object({ questionId: z.string().max(60), choice: z.number().int().min(0).max(9).nullable() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const day = tashkentDay();
  const q = dailyQuestions(day).find((x) => x.id === p.data.questionId);
  if (!q) return res.status(400).json({ error: "Bu savol bugungi quizda yo'q" });
  const choice = p.data.choice != null && p.data.choice < q.options.length ? p.data.choice : null;
  const s = await dailySession(req.user, day);
  const correct = choice === q.correct;
  const ins = await query("insert into quiz_answers (session_id, user_id, question_id, choice, is_correct) values ($1,$2,$3,$4,$5) on conflict do nothing returning question_id", [s.id, req.user.id, q.id, choice, correct]);
  if (!ins.rowCount) return res.status(409).json({ error: "Bu savolga javob berilgan" });
  if (correct) await query("insert into point_events (user_id, group_id, source, ref, points) values ($1, null, 'daily_quiz', $2, 1) on conflict (user_id, source, ref) where voided_at is null do nothing", [req.user.id, `${day}:${q.id}`]);
  else await wrongToCards(req.user.id, [q.id]);
  const st = await dailyState(req.user, day);
  if (st.done && !s.finished_at) {
    await query("update quiz_sessions set finished_at = now() where id = $1", [s.id]);
    await query("insert into quiz_results (session_id, user_id, score, correct_count, finished_at) values ($1,$2,$3,$3, now())", [s.id, req.user.id, st.correctCount]);
  }
  res.json({ correct, correctIndex: q.correct, explanation: q.explanation ?? "", done: st.done, correctCount: st.correctCount });
});
