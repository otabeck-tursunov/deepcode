// Ustoz vazifalari: bajarilganlik, muddatida/kech belgisi va guruh balli.
// Vazifa ichida: qadam (step), masala (problem) yoki kartochka to'plami (deck = qadamning kartochkalari).
import { query } from "../db/pool.js";
import { loadContent } from "./content.js";

const OK = "(status = 'accepted' or (status = 'pending' and browser_status = 'accepted'))";
export const ASSIGNMENT_POINTS = 15;
const LANGS = ["python", "javascript"];

const bucket = () => new Map();
const put = (m, k, v) => { if (!m.has(k)) m.set(k, v); return m.get(k); };

// Bir nechta foydalanuvchining hamma kerakli ma'lumoti (bir necha so'rov bilan)
export async function loadUserData(userIds) {
  const data = new Map(userIds.map((id) => [id, { solved: bucket(), attempts: bucket(), lessons: bucket(), cards: bucket() }]));
  if (!userIds.length) return data;
  const [acc, att, les, rev] = await Promise.all([
    query(`select user_id, problem_slug, language, min(created_at) t from submissions where user_id = any($1) and ${OK} group by 1, 2, 3`, [userIds]),
    query("select user_id, problem_slug, count(*)::int n from submissions where user_id = any($1) group by 1, 2", [userIds]),
    query("select * from lesson_progress where user_id = any($1)", [userIds]),
    query("select user_id, card_id, min(reviewed_at) t from card_reviews where user_id = any($1) group by 1, 2", [userIds]),
  ]);
  for (const r of acc.rows) data.get(r.user_id).solved.set(`${r.problem_slug}:${r.language}`, new Date(r.t));
  for (const r of att.rows) data.get(r.user_id).attempts.set(r.problem_slug, r.n);
  for (const r of les.rows) data.get(r.user_id).lessons.set(`${r.step}:${r.language}`, r);
  for (const r of rev.rows) data.get(r.user_id).cards.set(r.card_id, new Date(r.t));
  return data;
}

const maxDate = (list) => (list.some((x) => !x) ? null : new Date(Math.max(...list.map((d) => d.getTime()))));
const minDate = (list) => { const ok = list.filter(Boolean); return ok.length ? new Date(Math.min(...ok.map((d) => d.getTime()))) : null; };

function cardsDoneAt(d, step, lang) {
  const learn = loadContent().cards.filter((c) => c.step === step && c.language === lang && c.type !== "compare");
  return learn.length ? maxDate(learn.map((c) => d.cards.get(c.id))) : null;
}
function stepDoneAt(d, step, lang) {
  const { problems } = loadContent();
  const lp = d.lessons.get(`${step}:${lang}`);
  const need = problems.filter((p) => p.step === step && p.difficulty !== "hard");
  return maxDate([
    lp?.lesson_done_at ? new Date(lp.lesson_done_at) : null,
    lp?.test_passed_at ? new Date(lp.test_passed_at) : null,
    cardsDoneAt(d, step, lang),
    ...need.map((p) => d.solved.get(`${p.slug}:${lang}`)),
  ]);
}

// Element qachon bajarilgan (null — hali yo'q). Til berilmasa, har ikkala tildan eng erta
export function itemDoneAt(d, item, languages) {
  if (item.kind === "problem") return minDate(LANGS.map((l) => d.solved.get(`${item.ref}:${l}`)));
  const langs = languages?.length ? languages : LANGS;
  return minDate(langs.map((l) => (item.kind === "step" ? stepDoneAt(d, item.ref, l) : cardsDoneAt(d, item.ref, l))));
}

// state: ontime (muddatida, oldin bajarilgani ham) | late | partial | none
export function assignmentState(d, assignment, languages) {
  const items = assignment.items.map((it) => ({ ...it, doneAt: itemDoneAt(d, it, languages) }));
  const done = items.filter((i) => i.doneAt).length;
  const attempts = items.filter((i) => i.kind === "problem").reduce((a, i) => a + (d.attempts.get(i.ref) || 0), 0);
  let state = "none";
  if (done === items.length && items.length) {
    const finished = maxDate(items.map((i) => i.doneAt));
    state = !assignment.due_at || finished <= new Date(assignment.due_at) ? "ontime" : "late";
  } else if (done > 0 || attempts > 0) state = "partial";
  return { state, done, total: items.length, attempts, items };
}

export async function groupAssignments(groupId) {
  const { rows } = await query("select * from assignments where group_id = $1 order by due_at nulls last, id", [groupId]);
  if (!rows.length) return [];
  const items = (await query("select * from assignment_items where assignment_id = any($1) order by position, id", [rows.map((r) => r.id)])).rows;
  return rows.map((a) => ({ ...a, items: items.filter((i) => i.assignment_id === a.id).map((i) => ({ id: i.id, kind: i.kind, ref: i.ref })) }));
}

// Muddatida to'liq bajarilgan vazifa uchun 15 ball (faqat guruh reytingiga). Bir marta: unikal indeks.
export async function syncAssignmentPoints(groupId) {
  const assignments = await groupAssignments(groupId);
  if (!assignments.length) return 0;
  const g = (await query("select language from groups where id = $1", [groupId])).rows[0];
  const members = (await query("select user_id from group_members where group_id = $1", [groupId])).rows.map((r) => r.user_id);
  const data = await loadUserData(members);
  let awarded = 0;
  for (const a of assignments) for (const uid of members) {
    if (assignmentState(data.get(uid), a, g.language ? [g.language] : null).state !== "ontime") continue;
    const r = await query("insert into point_events (user_id, group_id, source, ref, points) values ($1,$2,'assignment',$3,$4) on conflict (user_id, source, ref) where voided_at is null do nothing returning id", [uid, groupId, String(a.id), ASSIGNMENT_POINTS]);
    awarded += r.rowCount;
  }
  return awarded;
}

// O'quvchining vazifalari ("Bugun" sahifasi uchun)
export async function userAssignments(userId) {
  const groups = (await query("select g.id, g.name, g.language from groups g join group_members m on m.group_id = g.id where m.user_id = $1 and g.archived_at is null", [userId])).rows;
  if (!groups.length) return [];
  const data = (await loadUserData([userId])).get(userId);
  const out = [];
  for (const g of groups) {
    for (const a of await groupAssignments(g.id)) {
      const st = assignmentState(data, a, g.language ? [g.language] : null);
      const overdueDone = st.state === "late" || st.state === "ontime";
      // tugallanganlar faqat muddati hali o'tmagan bo'lsa ko'rsatiladi
      if (overdueDone && a.due_at && new Date(a.due_at) < new Date(Date.now() - 7 * 864e5)) continue;
      out.push({ id: a.id, groupName: g.name, title: a.title, note: a.note, dueAt: a.due_at, state: st.state, done: st.done, total: st.total, items: st.items.map((i) => ({ kind: i.kind, ref: i.ref, title: i.kind === "problem" ? loadContent().bySlug.get(i.ref)?.title ?? i.ref : loadContent().steps.find((x) => x.id === i.ref)?.title ?? i.ref, done: !!i.doneAt })) });
    }
  }
  return out;
}
