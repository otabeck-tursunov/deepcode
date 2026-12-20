import crypto from "node:crypto";
import { query } from "../db/pool.js";
import { loadContent } from "./content.js";
import { evaluate } from "./compare.js";
import { awardForAccepted } from "./points.js";

const MAX_TRIES = 50;

export const judgeEnabled = () => !!process.env.JUDGE_URL;

export async function callJudge(job) {
  const res = await fetch(process.env.JUDGE_URL.replace(/\/$/, "") + "/run", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.JUDGE_TOKEN || ""}` },
    body: JSON.stringify(job),
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) throw new Error("judge " + res.status);
  return res.json();
}

// Izoh va bo'shliqsiz kod izi (o'xshash kod uchun)
export function codeHash(code, language) {
  const noComments = language === "python" ? code.replace(/#.*$/gm, "") : code.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  return crypto.createHash("sha1").update(noComments.replace(/\s+/g, "")).digest("hex");
}

export async function judgeSubmission(sub, judge = callJudge) {
  const problem = loadContent().bySlug.get(sub.problem_slug);
  if (!problem) return { skipped: true };
  const tests = problem.tests;
  let judged;
  try {
    judged = await judge({ language: sub.language, code: sub.code, fn: problem.fn[sub.language], args: tests.map((t) => t.args), io: !!problem.io, timeLimitMs: problem.timeLimitMs });
  } catch (e) {
    console.warn(`judge so'rovi muvaffaqiyatsiz (yechim ${sub.id}): ${e.message}`);
    await query("update submissions set judge_tries = judge_tries + 1 where id = $1", [sub.id]);
    return { retry: true, unreachable: true };
  }
  const out = evaluate(judged, tests);
  if (!out) { // judge tayyorlanmasdan yiqildi: navbatda qoladi
    console.warn(`judge natijasi noaniq (yechim ${sub.id}): status=${judged.status} ${judged.err || ""}`);
    await query("update submissions set judge_tries = judge_tries + 1 where id = $1", [sub.id]);
    return { retry: true };
  }
  const hash = out.status === "accepted" && problem.difficulty !== "easy" ? codeHash(sub.code, sub.language) : null;
  await query("update submissions set status = $1, detail = $2, code_hash = $3, judged_at = now() where id = $4",
    [out.status, out.detail, hash, sub.id]);
  let award = null;
  if (out.status === "accepted") award = await awardForAccepted(sub, problem);
  return { status: out.status, award };
}

let busy = false;
// Kutilayotgan yechimlarni eskisidan boshlab tekshiradi. judge o'chiq bo'lsa, yechim navbatda qoladi.
export async function drainQueue() {
  if (busy || !judgeEnabled()) return;
  busy = true;
  try {
    let last = 0;   // bir o'tishda har yechim bir marta: qotgan yechim keyingilarini to'smasin
    for (;;) {
      const { rows } = await query("select * from submissions where status = 'pending' and judge_tries < $1 and id > $2 order by id limit 1", [MAX_TRIES, last]);
      if (!rows[0]) break;
      last = rows[0].id;
      const r = await judgeSubmission(rows[0]);
      if (r.unreachable) break; // judge ishlamayapti: keyinroq
      if (r.skipped) await query("update submissions set judge_tries = $2 where id = $1", [rows[0].id, MAX_TRIES]);
    }
  } catch (e) { console.error("judge navbati:", e.message); }
  finally { busy = false; }
}

export function startJudgeLoop() {
  if (!judgeEnabled()) return;
  setInterval(drainQueue, 20_000).unref();
  drainQueue();
}
