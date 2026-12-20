// npm run check:content — kontent qoidalari (SPEC 5.5)
import fs from "node:fs";
import path from "node:path";
import { loadPyodide } from "pyodide";
import { isSame } from "../client/src/lib/runner.js";

const ROOT = path.resolve(import.meta.dirname, "../content");
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));

const steps = readJson("steps.json");
const tags = readJson("tags.json");
const stepIdx = Object.fromEntries(steps.map((s, i) => [s.id, i]));
const tagMap = new Map(tags.map((t) => [t.id, t]));
for (const t of tags) if (!(t.step in stepIdx)) err(`tags.json/${t.id}`, `noma'lum qadam: ${t.step}`);

const slugs = fs.readdirSync(path.join(ROOT, "problems"));
const problems = [];
for (const slug of slugs) {
  const dir = path.join(ROOT, "problems", slug);
  let p;
  try { p = JSON.parse(fs.readFileSync(path.join(dir, "problem.json"), "utf8")); } catch (e) { err(slug, "problem.json o'qilmadi: " + e.message); continue; }
  if (p.slug !== slug) err(slug, "slug papka nomiga teng emas");
  if (!(p.step in stepIdx)) err(slug, `noma'lum qadam: ${p.step}`);
  if (!["easy", "medium", "hard"].includes(p.difficulty)) err(slug, "difficulty noto'g'ri");
  if (!p.title || !p.fn?.python || !p.fn?.javascript) err(slug, "title yoki fn yo'q");
  if (!Array.isArray(p.tags) || p.tags.length < 2 || p.tags.length > 4) err(slug, "teglar soni 2–4 bo'lishi kerak");
  for (const t of p.tags || []) {
    const tag = tagMap.get(t);
    if (!tag) err(slug, `teg ro'yxatda yo'q: ${t}`);
    else if (stepIdx[tag.step] > stepIdx[p.step]) err(slug, `teg "${t}" (${tag.step}) masala qadamidan (${p.step}) keyin`);
  }
  // input()/print() usulida har bir argument bitta qator bo'ladi: hozircha faqat sonlar
  if (p.io && !p.tests.every((t) => t.args.every((a) => typeof a === "number"))) err(slug, "io masalada argumentlar faqat son bo'lishi kerak");
  const sample = p.tests.filter((t) => t.sample).length;
  const secret = p.tests.filter((t) => t.secret).length;
  const plain = p.tests.length - sample - secret;
  if (sample < 2) err(slug, "kamida 2 ta sample test kerak");
  if (plain < 2) err(slug, "kamida 2 ta oddiy test kerak");
  if (secret < 2) err(slug, "kamida 2 ta secret test kerak");
  for (const f of ["statement.md", "hints.md", "starter.py", "starter.js", "solution.py", "solution.js"])
    if (!fs.existsSync(path.join(dir, f))) err(slug, `${f} yo'q`);
  if (!fs.existsSync(path.join(dir, "hints.md")) || fs.readFileSync(path.join(dir, "hints.md"), "utf8").split(/^---\s*$/m).filter((s) => s.trim()).length < 3)
    err(slug, "hints.md: 2 ta maslahat va izoh (--- bilan ajratilgan) kerak");
  p.dir = dir;
  problems.push(p);
}

// Har qadam Easy'dan boshlanadi
for (const s of steps) {
  const list = problems.filter((p) => p.step === s.id).sort((a, b) => ["easy", "medium", "hard"].indexOf(a.difficulty) - ["easy", "medium", "hard"].indexOf(b.difficulty) || a.order - b.order);
  if (list.length && list[0].difficulty !== "easy") err(`qadam ${s.id}`, "Easy masaladan boshlanmaydi");
}

// Yechimlarni ishga tushirish
const runJs = (code, fn, args) => new Function("console", `"use strict";\n${code}\n;return ${fn};`)({ log() {} })(...structuredClone(args));
const py = await loadPyodide();
py.runPython(`
import json
def __run(code, fn, args_json):
    ns = {"__name__": "solution"}
    exec(compile(code, "solution.py", "exec"), ns)
    v = ns[fn](*json.loads(args_json))
    return json.dumps(v, allow_nan=False)
`);
const runPy = py.globals.get("__run");

for (const p of problems) {
  const solJs = fs.readFileSync(path.join(p.dir, "solution.js"), "utf8");
  const solPy = fs.readFileSync(path.join(p.dir, "solution.py"), "utf8");
  p.tests.forEach((t, i) => {
    try {
      const a = JSON.parse(JSON.stringify(runJs(solJs, p.fn.javascript, t.args) ?? null));
      if (!isSame(a, t.expected)) err(p.slug, `JavaScript yechim ${i + 1}-testdan o'tmadi: ${JSON.stringify(a)} != ${JSON.stringify(t.expected)}`);
    } catch (e) { err(p.slug, `JavaScript yechim ${i + 1}-testda xato: ${e.message}`); }
    try {
      const b = JSON.parse(runPy(solPy, p.fn.python, JSON.stringify(t.args)));
      if (!isSame(b, t.expected)) err(p.slug, `Python yechim ${i + 1}-testdan o'tmadi: ${JSON.stringify(b)} != ${JSON.stringify(t.expected)}`);
    } catch (e) { err(p.slug, `Python yechim ${i + 1}-testda xato: ${String(e.message).split("\n").at(-2) || e.message}`); }
  });
}


// ---------- Dars, kartochka va savollar (3-bosqich) ----------
py.runPython(`
import sys, io
def __cap(code):
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    try:
        exec(compile(code, "x.py", "exec"), {"__name__": "__main__"})
    finally:
        sys.stdout = old
    return buf.getvalue()
`);
const capPy = py.globals.get("__cap");
function capture(language, code) {
  if (language === "python") return capPy(code).trimEnd();
  const lines = [];
  const log = (...a) => lines.push(a.map((x) => (typeof x === "string" ? x : x === undefined ? "undefined" : JSON.stringify(x))).join(" "));
  new Function("console", `"use strict";\n${code}`)({ log, info: log, warn: log, error: log });
  return lines.join("\n");
}
const norm = (t) => String(t).split("\n").map((l) => l.trimEnd()).join("\n").trim();
const safe = (where, fn) => { try { fn(); } catch (e) { err(where, String(e.message).split("\n").filter(Boolean).at(-1)); } };

// Darslar: har qadam × har til
const words = (t) => t.replace(/```[\s\S]*?```/g, "").replace(/^#+\s*/gm, "").split(/\s+/).filter(Boolean).length;
for (const step of steps) for (const lang of ["python", "javascript"]) {
  const f = path.join(ROOT, "lessons", `${step.id}.${lang}.md`);
  const where = `lessons/${step.id}.${lang}.md`;
  if (!fs.existsSync(f)) { err(where, "dars yo'q"); continue; }
  const md = fs.readFileSync(f, "utf8");
  const n = words(md);
  if (n < 300 || n > 500) err(where, `matn ${n} so'z (300–500 bo'lishi kerak)`);
  const blocks = [...md.matchAll(/```(\w+)\n([\s\S]*?)```/g)];
  if (blocks.length < 2 || blocks.length > 3) err(where, `${blocks.length} ta kod namunasi (2–3 kerak)`);
  blocks.forEach((b, i) => {
    if (b[1] !== lang) err(where, `${i + 1}-namuna tili ${b[1]}, ${lang} kerak`);
    safe(`${where} (${i + 1}-namuna)`, () => capture(lang, b[2]));
  });
}

// Kartochkalar
const cardDir = path.join(ROOT, "cards");
const cards = fs.existsSync(cardDir) ? fs.readdirSync(cardDir).filter((f) => f.endsWith(".json")).flatMap((f) => JSON.parse(fs.readFileSync(path.join(cardDir, f), "utf8"))) : [];
const ids = new Set();
for (const c of cards) {
  const w = `cards/${c.id}`;
  if (ids.has(c.id)) err(w, "id takrorlangan");
  ids.add(c.id);
  if (!["term", "output", "blank", "compare"].includes(c.type)) err(w, `noma'lum type: ${c.type}`);
  if (!(c.step in stepIdx)) err(w, `noma'lum qadam: ${c.step}`);
  for (const t of c.tags || []) if (!tagMap.has(t)) err(w, `teg ro'yxatda yo'q: ${t}`);
  if (!["python", "javascript"].includes(c.language)) err(w, "language noto'g'ri");
  if (!c.front || !c.back) err(w, "front yoki back bo'sh");
  if (c.type === "output") safe(w, () => { const out = capture(c.language, c.code); if (norm(out) !== norm(c.back)) err(w, `kod ${JSON.stringify(out)} chiqaradi, kartochkada ${JSON.stringify(c.back)}`); });
  if (c.type === "blank") { if (!c.code?.includes("___")) err(w, "bo'sh joy (___) yo'q"); safe(w, () => capture(c.language, c.back)); }
  if (c.type === "compare") {
    if (!c.backLanguage || c.backLanguage === c.language) err(w, "backLanguage noto'g'ri");
    safe(w, () => { const a = capture(c.language, c.code), b = capture(c.backLanguage, c.back); if (norm(a) !== norm(b)) err(w, `ikki tilda natija har xil: ${JSON.stringify(a)} va ${JSON.stringify(b)}`); });
  }
}
if (cards.length < 100) err("cards", `${cards.length} ta kartochka (kamida 100 kerak)`);

// Quizlar
const quizDir = path.join(ROOT, "quizzes");
const quizzes = fs.existsSync(quizDir) ? fs.readdirSync(quizDir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(quizDir, f), "utf8"))) : [];
const qids = new Set();
for (const quiz of quizzes) {
  for (const q of quiz.questions) {
    const w = `quizzes/${quiz.slug}/${q.id}`;
    if (qids.has(q.id)) err(w, "savol id takrorlangan");
    qids.add(q.id);
    const lang = q.language || quiz.language;
    if (!(q.step in stepIdx)) err(w, "noma'lum qadam");
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) err(w, "variantlar soni noto'g'ri");
    else if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) err(w, "correct indeksi noto'g'ri");
    else if (new Set(q.options).size !== q.options.length) err(w, "variantlar takrorlangan");
    if (!q.explanation) err(w, "izoh yo'q");
    for (const t of q.tags || []) if (!tagMap.has(t)) err(w, `teg ro'yxatda yo'q: ${t}`);
    if (q.verify) safe(w, () => { const out = capture(lang, q.code); if (norm(out) !== norm(q.options[q.correct])) err(w, `kod ${JSON.stringify(out)} chiqaradi, javob ${JSON.stringify(q.options[q.correct])}`); });
  }
  if (quiz.slug.startsWith("test-") && quiz.questions.length < 5) err(`quizzes/${quiz.slug}`, "qadam testida kamida 5 savol kerak");
}
for (const step of steps) for (const lang of ["python", "javascript"]) if (!quizzes.some((q) => q.slug === `test-${step.id}-${lang}`)) err("quizzes", `test-${step.id}-${lang} yo'q`);
// Jonli quizlar: har biri 10 savol, 5 ta Python va 5 ta JavaScript
const live = quizzes.filter((q) => q.kind === "live");
for (const quiz of live) if (quiz.questions.length !== 10) err(`quizzes/${quiz.slug}`, `jonli quizda 10 savol kerak (${quiz.questions.length})`);
for (const lang of ["python", "javascript"]) if (live.filter((q) => q.language === lang).length !== 5) err("quizzes", `${lang} uchun 5 ta jonli quiz kerak`);

if (errors.length) {
  console.error(`\n✗ ${errors.length} ta xato:\n` + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
console.log(`✓ ${problems.length} ta masala, ${tags.length} ta teg, ${steps.length} ta qadam, ${steps.length * 2} ta dars, ${cards.length} ta kartochka, ${qids.size} ta savol — hammasi joyida`);
