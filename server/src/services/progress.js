import { query } from "../db/pool.js";
import { loadContent } from "./content.js";
import { tashkentDay, dayStart, nextDayStart } from "./dates.js";

export const PASS_PERCENT = 70;
export const DAILY_NEW_LIMIT = 10;
const OK = "(status = 'accepted' or (status = 'pending' and browser_status = 'accepted'))";

export async function lessonRows(userId) {
  return (await query("select * from lesson_progress where user_id = $1", [userId])).rows;
}

// Foydalanuvchi o'rganayotgan tillar: asosiy til + dars ochgan boshqa til
export function userLanguages(user, rows) {
  const set = new Set(rows.map((r) => r.language));
  if (user.language) set.add(user.language);
  return set;
}

export const stepTestQuiz = (step, language) => loadContent().quizzes.find((q) => q.slug === `test-${step}-${language}`);
// Qadam testi savollari faqat test-<qadam>-<til> quizidan (jonli quiz savollari aralashmaydi)
export const stepQuestions = (step, language) => (stepTestQuiz(step, language)?.questions ?? []).map((q) => ({ ...q, language: q.language || language }));

export async function solvedSlugs(userId, language) {
  const sql = `select distinct problem_slug from submissions where user_id = $1 and ${OK}` + (language ? " and language = $2" : "");
  const { rows } = await query(sql, language ? [userId, language] : [userId]);
  return new Set(rows.map((r) => r.problem_slug));
}

export async function seenCardIds(userId) {
  const { rows } = await query("select card_id from card_states where user_id = $1", [userId]);
  return new Set(rows.map((r) => r.card_id));
}

// Qadam holati: dars → kartochkalar → masalalar → test
export function stepStatuses({ language, lessons, seen, solved }) {
  const { steps, problems, cards } = loadContent();
  return steps.map((s) => {
    const lp = lessons.find((r) => r.step === s.id && r.language === language);
    const learn = cards.filter((c) => c.step === s.id && c.language === language && c.type !== "compare");
    const need = problems.filter((p) => p.step === s.id && p.difficulty !== "hard");
    const cardsSeen = learn.filter((c) => seen.has(c.id)).length;
    const problemsSolved = need.filter((p) => solved.has(p.slug)).length;
    const lessonDone = !!lp?.lesson_done_at;
    const passed = !!lp?.test_passed_at;
    return {
      id: s.id, title: s.title, about: s.about,
      hasLesson: !!loadContent().lessons[`${s.id}.${language}`],
      lessonDone,
      cards: { seen: cardsSeen, total: learn.length },
      problems: { solved: problemsSolved, total: need.length },
      test: { score: lp?.test_score ?? null, passed, questions: stepQuestions(s.id, language).length },
      completed: lessonDone && cardsSeen >= learn.length && problemsSolved >= need.length && passed,
    };
  });
}

// Joriy qadam: boshlang'ich qadamdan boshlab birinchi tugallanmagani
export function currentStepIndex(statuses, startStep) {
  const start = Math.max(0, statuses.findIndex((s) => s.id === startStep));
  const idx = statuses.findIndex((s, i) => i >= start && !s.completed);
  return idx === -1 ? statuses.length - 1 : idx;
}

export async function pathFor(user, language) {
  const [lessons, seen, solved] = await Promise.all([lessonRows(user.id), seenCardIds(user.id), solvedSlugs(user.id, language)]);
  const statuses = stepStatuses({ language, lessons, seen, solved });
  const current = currentStepIndex(statuses, user.start_step);
  return { language, steps: statuses.map((s, i) => ({ ...s, current: i === current })), currentIndex: current, lessons, seen };
}

// Bugungi navbat: takrorlash vaqti kelganlar + yangi kartochkalar (kuniga 10 tagacha)
export async function cardQueue(user, now = new Date()) {
  const { cards, steps } = loadContent();
  const day = tashkentDay(now);
  const endOfDay = nextDayStart(day);
  const [lessons, seen] = await Promise.all([lessonRows(user.id), seenCardIds(user.id)]);
  const langs = userLanguages(user, lessons);

  const dueRows = (await query("select card_id, due, fsrs from card_states where user_id = $1 and due < $2 order by due", [user.id, endOfDay])).rows;

  const primary = user.language && langs.has(user.language) ? user.language : [...langs][0];
  const statuses = primary ? stepStatuses({ language: primary, lessons, seen, solved: await solvedSlugs(user.id, primary) }) : [];
  const cur = statuses.length ? currentStepIndex(statuses, user.start_step) : -1;
  const startIdx = Math.max(0, steps.findIndex((s) => s.id === user.start_step));
  const unlocked = new Set(steps.filter((_, i) => i >= startIdx && i <= cur).map((s) => s.id));

  const introduced = (await query(
    `select count(*)::int as n from (select card_id, min(reviewed_at) m from card_reviews where user_id = $1 group by card_id) x where m >= $2 and m < $3`,
    [user.id, dayStart(day), endOfDay])).rows[0].n;
  const room = Math.max(0, DAILY_NEW_LIMIT - introduced);
  const both = langs.size > 1;
  const stepOrder = Object.fromEntries(steps.map((s, i) => [s.id, i]));
  const fresh = cards
    .filter((c) => unlocked.has(c.step) && !seen.has(c.id) && (c.type === "compare" ? both : langs.has(c.language)))
    .sort((a, b) => (b.type === "compare") - (a.type === "compare") || stepOrder[a.step] - stepOrder[b.step] || a.id.localeCompare(b.id))
    .slice(0, room);
  return { day, due: dueRows.map((r) => r.card_id), fresh: fresh.map((c) => c.id), introduced, room };
}
