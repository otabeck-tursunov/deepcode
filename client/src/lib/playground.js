import { createRunner } from "./runner.js";

// Darsdagi kod namunalarini ishga tushirish: mavjud runner'ga bo'sh funksiya qo'shib, chop etilgan matnni olamiz.
const runners = {};
const getRunner = (language) => (runners[language] ||= createRunner(language));

export function disposePlaygrounds() {
  for (const k of Object.keys(runners)) { runners[k].dispose(); delete runners[k]; }
}

export async function runSnippet(language, code) {
  const wrapped = language === "python" ? `${code}\n\ndef __play():\n    return None\n` : `${code}\nfunction __play() {}\n`;
  const res = await getRunner(language).run({ code: wrapped, fn: "__play", tests: [{ args: [], expected: null }], timeLimitMs: 3000 });
  const r = res.results[0] || {};
  return { status: res.status, out: (r.out || "").trimEnd(), error: r.error || null, line: r.line || null };
}
