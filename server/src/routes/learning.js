import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { loadContent, publicQuestion } from "../services/content.js";
import { pathFor, stepQuestions, stepTestQuiz, PASS_PERCENT } from "../services/progress.js";
import { gradeBatch } from "../services/quizzes.js";

export const learningRouter = Router();
const LANGS = z.enum(["python", "javascript"]);
const langOf = (req) => LANGS.safeParse(req.query.til ?? req.body?.til).data ?? req.user.language ?? "python";

// O'quv yo'li: har qadam — dars, kartochkalar, masalalar, test
learningRouter.get("/path", requireAuth, async (req, res) => {
  const p = await pathFor(req.user, langOf(req));
  res.json({ language: p.language, steps: p.steps, currentIndex: p.currentIndex });
});

learningRouter.get("/lessons/:step", requireAuth, async (req, res) => {
  const language = langOf(req);
  const { lessons, steps } = loadContent();
  const step = steps.find((s) => s.id === req.params.step);
  const markdown = lessons[`${req.params.step}.${language}`];
  if (!step || !markdown) return res.status(404).json({ error: "Dars topilmadi" });
  // Dars ochilishi tilni "boshlangan" deb belgilaydi (ikkinchi til uchun compare kartochkalar shundan keyin chiqadi)
  const { rows } = await query(
    `insert into lesson_progress (user_id, step, language) values ($1,$2,$3)
     on conflict (user_id, step, language) do update set step = excluded.step returning lesson_done_at`, [req.user.id, step.id, language]);
  res.json({ step: step.id, title: step.title, language, markdown, done: !!rows[0].lesson_done_at });
});

learningRouter.post("/lessons/:step/done", requireAuth, async (req, res) => {
  const language = langOf(req);
  if (!loadContent().lessons[`${req.params.step}.${language}`]) return res.status(404).json({ error: "Dars topilmadi" });
  await query(
    `insert into lesson_progress (user_id, step, language, lesson_done_at) values ($1,$2,$3, now())
     on conflict (user_id, step, language) do update set lesson_done_at = coalesce(lesson_progress.lesson_done_at, now())`, [req.user.id, req.params.step, language]);
  res.json({ ok: true });
});

learningRouter.get("/steps/:step/test", requireAuth, async (req, res) => {
  const language = langOf(req);
  const qs = stepQuestions(req.params.step, language);
  if (!qs.length) return res.status(404).json({ error: "Test topilmadi" });
  res.json({ step: req.params.step, language, passPercent: PASS_PERCENT, questions: qs.map(publicQuestion) });
});

const answersSchema = z.object({ answers: z.array(z.object({ id: z.string().max(60), choice: z.number().int().nullable() })).max(50) });

learningRouter.post("/steps/:step/test", requireAuth, async (req, res) => {
  const language = langOf(req);
  const quiz = stepTestQuiz(req.params.step, language);
  const p = answersSchema.safeParse(req.body);
  if (!quiz || !p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  // Faqat shu testning savollari hisoblanadi, javobsiz qolganlari xato
  const given = new Map(p.data.answers.map((a) => [a.id, a.choice]));
  const answers = quiz.questions.map((q) => ({ id: q.id, choice: given.get(q.id) ?? null }));
  const graded = await gradeBatch(req.user, { quizSlug: quiz.slug, answers });
  const passed = graded.percent >= PASS_PERCENT;
  await query(
    `insert into lesson_progress (user_id, step, language, test_score, test_passed_at) values ($1,$2,$3,$4, case when $5 then now() end)
     on conflict (user_id, step, language) do update set
       test_score = greatest(coalesce(lesson_progress.test_score, 0), excluded.test_score),
       test_passed_at = coalesce(lesson_progress.test_passed_at, excluded.test_passed_at)`,
    [req.user.id, req.params.step, language, graded.percent, passed]);
  res.json({ ...graded, passed, passPercent: PASS_PERCENT });
});

// Mashq: istalgan payt, ball yo'q. Qadam va til bo'yicha 5 ta tasodifiy savol.
learningRouter.get("/quiz/practice", requireAuth, (req, res) => {
  const language = langOf(req);
  const step = String(req.query.qadam || "");
  const pool = loadContent().questions.filter((q) => q.language === language && (!step || q.step === step));
  const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 5);
  if (!picked.length) return res.status(404).json({ error: "Savollar topilmadi" });
  res.json({ language, step: step || null, questions: picked.map(publicQuestion) });
});

learningRouter.post("/quiz/practice", requireAuth, async (req, res) => {
  const p = answersSchema.safeParse(req.body);
  if (!p.success || !p.data.answers.length) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  res.json(await gradeBatch(req.user, { quizSlug: "mashq", answers: p.data.answers }));
});
