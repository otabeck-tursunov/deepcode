import { query } from "../db/pool.js";
import { loadContent } from "./content.js";
import { newState } from "./fsrs.js";

// Xato qilingan savol kartochkaga aylanadi: id "quiz:<savol id>", darhol takrorlashga tushadi
export async function wrongToCards(userId, questionIds) {
  for (const qid of questionIds) {
    await query("insert into card_states (user_id, card_id, due, fsrs) values ($1, $2, now(), $3) on conflict do nothing", [userId, `quiz:${qid}`, JSON.stringify(newState())]);
  }
}

// Mashq va qadam testi: hammasi bir yo'la baholanadi (server to'g'ri javobni biladi)
export async function gradeBatch(user, { quizSlug, mode = "practice", answers }) {
  const { questionById } = loadContent();
  const results = [];
  for (const a of answers) {
    const q = questionById.get(a.id);
    if (!q) continue;
    const choice = Number.isInteger(a.choice) && a.choice >= 0 && a.choice < q.options.length ? a.choice : null;
    results.push({ id: q.id, choice, correct: choice === q.correct, correctIndex: q.correct, explanation: q.explanation ?? "" });
  }
  const correctCount = results.filter((r) => r.correct).length;
  const s = (await query("insert into quiz_sessions (quiz_slug, mode, host_id, started_at, finished_at) values ($1,$2,$3, now(), now()) returning id", [quizSlug, mode, user.id])).rows[0];
  await query("insert into quiz_results (session_id, user_id, score, correct_count, finished_at) values ($1,$2,0,$3, now())", [s.id, user.id, correctCount]);
  for (const r of results) await query("insert into quiz_answers (session_id, user_id, question_id, choice, is_correct) values ($1,$2,$3,$4,$5) on conflict do nothing", [s.id, user.id, r.id, r.choice, r.correct]);
  await wrongToCards(user.id, results.filter((r) => !r.correct).map((r) => r.id));
  return { results, correctCount, total: results.length, percent: results.length ? Math.round((correctCount / results.length) * 100) : 0 };
}
