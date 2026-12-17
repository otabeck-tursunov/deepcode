import { query } from "../db/pool.js";

export const BASE = { easy: 10, medium: 20, hard: 40 };
export const SECOND = { easy: 5, medium: 10, hard: 20 };
// Umumiy ball bo'yicha unvonlar (pasaymaydi)
export const TITLES = [["Grossmeyster", 1500], ["Usta", 700], ["Yechuvchi", 300], ["Izlanuvchi", 100], ["Boshlovchi", 0]];
export const titleFor = (total) => TITLES.find(([, min]) => total >= min)[0];

// Qabul qilingan yechim uchun ball. Bir ish uchun bir marta (unikal indeks). 
export async function awardForAccepted(sub, problem) {
  // Yechimni yechishdan oldin ochgan bo'lsa, ball yo'q
  const viewed = await query(
    `select 1 from solution_views v
      where v.user_id = $1 and v.problem_slug = $2 and v.viewed_at <= $3
        and not exists (select 1 from submissions s where s.user_id = $1 and s.problem_slug = $2
                          and s.status = 'accepted' and s.created_at < v.viewed_at)`,
    [sub.user_id, sub.problem_slug, sub.created_at]);
  if (viewed.rowCount) return { awarded: 0, reason: "solution_viewed" };

  const first = await query(
    "select language from submissions where user_id = $1 and problem_slug = $2 and status = 'accepted' order by id limit 1",
    [sub.user_id, sub.problem_slug]);
  const firstLang = first.rows[0]?.language ?? sub.language;
  const [source, ref, points] = firstLang === sub.language
    ? ["problem", sub.problem_slug, BASE[problem.difficulty]]
    : ["problem_lang", `${sub.problem_slug}:${sub.language}`, SECOND[problem.difficulty]];
  const r = await query(
    "insert into point_events (user_id, group_id, source, ref, points) values ($1, null, $2, $3, $4) on conflict (user_id, source, ref) where voided_at is null do nothing returning id",
    [sub.user_id, source, ref, points]);
  return { awarded: r.rowCount ? points : 0, source };
}
