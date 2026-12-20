import fs from "node:fs";
import path from "node:path";

export const CONTENT_DIR = process.env.CONTENT_DIR || path.resolve(import.meta.dirname, "../../../content");
const read = (...p) => fs.readFileSync(path.join(CONTENT_DIR, ...p), "utf8");
const readOpt = (...p) => (fs.existsSync(path.join(CONTENT_DIR, ...p)) ? read(...p) : null);

let cache;
export function loadContent() {
  if (cache) return cache;
  const steps = JSON.parse(read("steps.json"));
  const tags = JSON.parse(read("tags.json"));
  const problems = [];
  const dir = path.join(CONTENT_DIR, "problems");
  for (const slug of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const meta = JSON.parse(read("problems", slug, "problem.json"));
    const hints = (readOpt("problems", slug, "hints.md") || "").split(/^---\s*$/m).map((s) => s.trim());
    problems.push({
      ...meta,
      statement: read("problems", slug, "statement.md"),
      hints: hints.slice(0, 2).filter(Boolean),
      explanation: hints[2] || "",
      starter: { python: readOpt("problems", slug, "starter.py") ?? "", javascript: readOpt("problems", slug, "starter.js") ?? "" },
      solution: { python: readOpt("problems", slug, "solution.py"), javascript: readOpt("problems", slug, "solution.js") },
    });
  }
  const lessons = {};
  const ldir = path.join(CONTENT_DIR, "lessons");
  for (const f of fs.existsSync(ldir) ? fs.readdirSync(ldir) : []) {
    const m = /^(.+)\.(python|javascript)\.md$/.exec(f);
    if (m) lessons[`${m[1]}.${m[2]}`] = fs.readFileSync(path.join(ldir, f), "utf8");
  }
  const cards = [];
  const cdir = path.join(CONTENT_DIR, "cards");
  for (const f of fs.existsSync(cdir) ? fs.readdirSync(cdir).sort() : []) if (f.endsWith(".json")) cards.push(...JSON.parse(fs.readFileSync(path.join(cdir, f), "utf8")));
  const quizzes = [];
  const qdir = path.join(CONTENT_DIR, "quizzes");
  for (const f of fs.existsSync(qdir) ? fs.readdirSync(qdir).sort() : []) if (f.endsWith(".json")) quizzes.push(JSON.parse(fs.readFileSync(path.join(qdir, f), "utf8")));
  const questions = quizzes.flatMap((q) => q.questions.map((x) => ({ ...x, language: x.language || q.language, quiz: q.slug })));
  const stepIndex = Object.fromEntries(steps.map((s, i) => [s.id, i]));
  const diffIndex = { easy: 0, medium: 1, hard: 2 };
  problems.sort((a, b) => stepIndex[a.step] - stepIndex[b.step] || diffIndex[a.difficulty] - diffIndex[b.difficulty] || a.order - b.order);
  cache = { steps, tags, problems, lessons, cards, quizzes, questions, cardById: new Map(cards.map((c) => [c.id, c])), questionById: new Map(questions.map((q) => [q.id, q])), bySlug: new Map(problems.map((p) => [p.slug, p])), stepIndex };
  return cache;
}

// Brauzerga faqat secret bo'lmagan testlar chiqadi. Yechim va secret testlar hech qachon.
export function publicProblem(p, { withStatement = false } = {}) {
  const base = { slug: p.slug, title: p.title, step: p.step, order: p.order, difficulty: p.difficulty, tags: p.tags };
  if (!withStatement) return base;
  return {
    ...base,
    fn: p.fn,
    io: !!p.io,
    timeLimitMs: p.timeLimitMs,
    statement: p.statement,
    starter: p.starter,
    hintCount: p.hints.length,
    tests: p.tests.filter((t) => !t.secret).map((t) => ({ args: t.args, expected: t.expected, sample: !!t.sample })),
    secretCount: p.tests.filter((t) => t.secret).length,
  };
}

// Savol brauzerga to'g'ri javobsiz va izohsiz chiqadi
export const publicQuestion = (q) => ({ id: q.id, step: q.step, language: q.language, prompt: q.prompt, code: q.code ?? null, options: q.options, seconds: q.seconds ?? 20 });

// Kartochka: kontentdan yoki xato qilingan savoldan (quiz:<id>)
export function cardView(id) {
  const { cardById, questionById } = loadContent();
  if (id.startsWith("quiz:")) {
    const q = questionById.get(id.slice(5));
    if (!q) return null;
    return { id, type: "quiz", language: q.language, step: q.step, front: q.prompt, code: q.code ?? null, back: q.options[q.correct], explanation: q.explanation ?? "" };
  }
  const c = cardById.get(id);
  return c ? { id: c.id, type: c.type, language: c.language, step: c.step, front: c.front, code: c.code ?? null, back: c.back, backLanguage: c.backLanguage ?? null, explanation: c.explanation ?? "" } : null;
}
