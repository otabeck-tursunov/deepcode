import { query } from "../db/pool.js";
import { loadContent } from "./content.js";
import { newCode } from "../routes/groups.js";
import { Room, LIMITS } from "./liveRoom.js";
import { wrongToCards } from "./quizzes.js";

const OK = "(status = 'accepted' or (status = 'pending' and browser_status = 'accepted'))";
const rooms = new Map();           // kod → Room
const byUser = new Map();          // userId → kod (faol xona)

export const liveQuizzes = () => loadContent().quizzes.filter((q) => q.kind === "live").map((q) => ({ slug: q.slug, title: q.title, language: q.language, count: q.questions.length }));
export const getRoom = (code) => rooms.get(String(code).toUpperCase());
export const activeRoomOf = (userId) => { const r = rooms.get(byUser.get(userId)); return r && r.status !== "finished" ? r : null; };
export const bindUser = (userId, code) => byUser.set(userId, code);
export const unbindUser = (userId, code) => { if (byUser.get(userId) === code) byUser.delete(userId); };

export function createRoom({ io, quizSlug, mode, host, group }) {
  const quiz = loadContent().quizzes.find((q) => q.slug === quizSlug && q.kind === "live");
  if (!quiz) return { error: "Quiz topilmadi" };
  let code;
  do code = newCode(6); while (rooms.has(code));
  const room = new Room({ code, quiz, mode, host, group, io, onFinish: persist });
  rooms.set(code, room);
  return { room };
}

// Natijani bazaga yozish, xatolarni kartochkaga aylantirish, sinf ballari
async function persist(room) {
  const s = (await query(
    "insert into quiz_sessions (quiz_slug, mode, host_id, group_id, started_at, finished_at) values ($1,$2,$3,$4,$5, now()) returning id",
    [room.quiz.slug, room.mode, room.host.userId, room.group?.id ?? null, room.startedAt ?? new Date()])).rows[0];
  const total = room.questions.length;
  const extras = {};
  const players = room.ranked.map((r) => r.player);
  const solved = new Map();
  if (players.length) {
    const rows = (await query(`select user_id, problem_slug from submissions where user_id = any($1) and ${OK} group by 1, 2`, [players.map((p) => p.userId)])).rows;
    for (const r of rows) { if (!solved.has(r.user_id)) solved.set(r.user_id, new Set()); solved.get(r.user_id).add(r.problem_slug); }
  }
  for (const { player, place } of room.ranked) {
    await query("insert into quiz_results (session_id, user_id, score, correct_count, place, finished_at) values ($1,$2,$3,$4,$5, now())", [s.id, player.userId, player.score, player.correct, place]);
    for (const [qid, a] of player.answers) await query("insert into quiz_answers (session_id, user_id, question_id, choice, is_correct, ms) values ($1,$2,$3,$4,$5,$6) on conflict do nothing", [s.id, player.userId, qid, a.choice, a.correct, a.ms]);
    const wrong = room.questions.filter((q) => !player.answers.get(q.id)?.correct).map((q) => q.id);
    await wrongToCards(player.userId, wrong);

    // tavsiya: eng ko'p xato qilingan qadamdan yechilmagan masala
    const byStep = {};
    for (const q of room.questions) if (wrong.includes(q.id)) byStep[q.step] = (byStep[q.step] || 0) + 1;
    const step = Object.entries(byStep).sort((a, b) => b[1] - a[1])[0]?.[0];
    const mine = solved.get(player.userId) || new Set();
    const rec = step ? loadContent().problems.find((p) => p.step === step && !mine.has(p.slug)) : null;
    extras[player.userId] = { recommended: rec ? { slug: rec.slug, title: rec.title } : null, points: null };
  }

  // Sinf: faqat guruh reytingiga (group_id bilan). Duelda ball yo'q.
  if (room.mode === "class" && room.group) {
    const placeBonus = { 1: 15, 2: 10, 3: 5 };
    for (const { player, place } of room.ranked) {
      let part = 0, bonus = 0;
      if (player.answers.size >= Math.ceil(total / 2)) {
        const r = await query("insert into point_events (user_id, group_id, source, ref, points) values ($1,$2,'class_quiz',$3,5) on conflict (user_id, source, ref) where voided_at is null do nothing returning id", [player.userId, room.group.id, `${s.id}:qatnashdi`]);
        part = r.rowCount ? 5 : 0;
      }
      if (players.length >= 4 && placeBonus[place]) {
        const r = await query("insert into point_events (user_id, group_id, source, ref, points) values ($1,$2,'class_quiz',$3,$4) on conflict (user_id, source, ref) where voided_at is null do nothing returning id", [player.userId, room.group.id, `${s.id}:orin`, placeBonus[place]]);
        bonus = r.rowCount ? placeBonus[place] : 0;
      }
      extras[player.userId].points = { participation: part, place: bonus };
    }
  }
  for (const p of players) unbindUser(p.userId, room.code);
  unbindUser(room.host.userId, room.code);
  setTimeout(() => { room.destroy(); rooms.delete(room.code); }, 10 * 60_000).unref();
  return { sessionId: s.id, extras };
}

// Tashlab ketilgan xonalarni tozalash
export function startRoomJanitor() {
  setInterval(() => {
    for (const [code, r] of rooms) if (r.status === "lobby" && Date.now() - r.createdAt > 30 * 60_000) { r.destroy(); rooms.delete(code); for (const p of r.players.keys()) unbindUser(p, code); unbindUser(r.host.userId, code); }
  }, 60_000).unref();
}
export { LIMITS };
