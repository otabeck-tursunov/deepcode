import { Router } from "express";
import { query } from "../db/pool.js";
import { loadContent, publicProblem } from "../services/content.js";
import { optionalAuth, requireAuth } from "../services/auth.js";

export const problemsRouter = Router();
const TRIAL_STEP = "asoslar";

// slug -> { python: bool, javascript: bool, attempts: n }
async function userState(userId) {
  const map = new Map();
  if (!userId) return map;
  const { rows } = await query(
    `select problem_slug, language, count(*)::int as n,
            bool_or(status = 'accepted' or (status = 'pending' and browser_status = 'accepted')) as solved
     from submissions where user_id = $1 group by problem_slug, language`, [userId]);
  for (const r of rows) {
    const s = map.get(r.problem_slug) || { python: false, javascript: false, attempts: 0, failed: 0 };
    s[r.language] = r.solved; s.attempts += r.n;
    map.set(r.problem_slug, s);
  }
  return map;
}
const isSolved = (s) => !!s && (s.python || s.javascript);

problemsRouter.get("/", optionalAuth, async (req, res) => {
  const { steps, tags, problems } = loadContent();
  const state = await userState(req.user?.id);
  const wantTags = String(req.query.teg || "").split(",").filter(Boolean);
  const { qadam, qiyinlik, holat, til } = req.query;
  const solvedIn = (p) => { const s = state.get(p.slug); return til ? !!s?.[til] : isSolved(s); };
  const list = problems
    .filter((p) => (!qadam || p.step === qadam) && (!qiyinlik || p.difficulty === qiyinlik) && wantTags.every((t) => p.tags.includes(t)))
    .filter((p) => !holat || (holat === "yechilgan" ? solvedIn(p) : holat === "yechilmagan" ? !solvedIn(p) : holat === "urinilgan" ? !solvedIn(p) && (state.get(p.slug)?.attempts || 0) > 0 : true))
    .map((p) => ({ ...publicProblem(p), solved: solvedIn(p), locked: !req.user && p.step !== TRIAL_STEP }));
  const tagProgress = tags.map((t) => {
    const all = problems.filter((p) => p.tags.includes(t.id));
    return { ...t, total: all.length, solved: all.filter((p) => isSolved(state.get(p.slug))).length };
  }).filter((t) => t.total > 0);
  res.json({ problems: list, tags: tagProgress, steps });
});

// Keyingi masala: joriy qadamdagi birinchi yechilmagan, yo'q bo'lsa keyingi qadamlardan.
problemsRouter.get("/next", requireAuth, async (req, res) => {
  const { problems, stepIndex, bySlug } = loadContent();
  const state = await userState(req.user.id);
  const from = bySlug.get(String(req.query.from || ""));
  const startStep = from?.step || req.user.start_step || "asoslar";
  const from_i = stepIndex[startStep] ?? 0;
  const next = problems.find((p) => stepIndex[p.step] >= from_i && !isSolved(state.get(p.slug)) && p.slug !== from?.slug)
    || problems.find((p) => !isSolved(state.get(p.slug)) && p.slug !== from?.slug);
  res.json({ slug: next?.slug ?? null });
});

problemsRouter.get("/:slug", optionalAuth, async (req, res) => {
  const { bySlug, steps, problems, stepIndex } = loadContent();
  const p = bySlug.get(req.params.slug);
  if (!p) return res.status(404).json({ error: "Masala topilmadi" });
  if (!req.user && p.step !== TRIAL_STEP) return res.status(401).json({ error: "Bu masalani ochish uchun ro'yxatdan o'ting" });
  const state = await userState(req.user?.id);
  const s = state.get(p.slug);
  const out = { ...publicProblem(p, { withStatement: true }), solved: isSolved(s), attempts: s?.attempts || 0, solvedIn: { python: !!s?.python, javascript: !!s?.javascript } };
  if (req.user) {
    const earlier = steps.find((st) => stepIndex[st.id] < stepIndex[p.step]
      && problems.some((q) => q.step === st.id && q.difficulty !== "hard" && !isSolved(state.get(q.slug))));
    if (earlier) out.earlierIncompleteStep = earlier.title;
    if (!out.solved && out.attempts >= 5) {
      const easier = problems.find((q) => q.slug !== p.slug && !isSolved(state.get(q.slug)) && q.tags.some((t) => p.tags.includes(t))
        && ({ easy: 0, medium: 1, hard: 2 }[q.difficulty] < { easy: 0, medium: 1, hard: 2 }[p.difficulty]));
      if (easier) out.suggestion = publicProblem(easier);
    }
  }
  res.json(out);
});

problemsRouter.get("/:slug/hints/:level", optionalAuth, (req, res) => {
  const p = loadContent().bySlug.get(req.params.slug);
  if (!p) return res.status(404).json({ error: "Masala topilmadi" });
  if (!req.user && p.step !== TRIAL_STEP) return res.status(401).json({ error: "Ro'yxatdan o'ting" });
  const hint = p.hints[Number(req.params.level) - 1];
  if (!hint) return res.status(404).json({ error: "Maslahat yo'q" });
  res.json({ hint });
});

problemsRouter.get("/:slug/solution", requireAuth, async (req, res) => {
  const p = loadContent().bySlug.get(req.params.slug);
  if (!p) return res.status(404).json({ error: "Masala topilmadi" });
  const s = (await userState(req.user.id)).get(p.slug);
  const solved = isSolved(s);
  if (!solved && (s?.attempts || 0) < 5)
    return res.status(403).json({ error: "Yechim masala yechilgach yoki 5 urinishdan keyin ochiladi" });
  if (!solved) await query("insert into solution_views (user_id, problem_slug) values ($1,$2) on conflict do nothing", [req.user.id, p.slug]);
  res.json({ solution: p.solution, explanation: p.explanation, countsForPoints: solved });
});
