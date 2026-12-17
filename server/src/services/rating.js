import { query } from "../db/pool.js";
import { titleFor } from "./points.js";

const SQL = `
with totals as (
  select u.id, u.name, u.username, u.avatar_version, coalesce(sum(p.points), 0)::int as points
  from users u
  left join point_events p
    on p.user_id = u.id
   and p.voided_at is null
   and ($1::timestamptz is null or p.created_at >= $1)
   and ($3::timestamptz is null or p.created_at < $3)
   and (p.group_id is null or p.group_id = $2)
  where not u.hidden_from_rating
    and ($2::int is null or exists (
      select 1 from group_members m where m.group_id = $2 and m.user_id = u.id))
  group by u.id
)
select id, name, username, avatar_version, points, rank() over (order by points desc)::int as place
from totals
where points > 0
order by place, name`;

export const ranking = async (from, groupId, to = null) => (await query(SQL, [from, groupId, to])).rows;

export async function periodStarts() {
  const { rows } = await query(`select
    (date_trunc('week',  now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent') as week,
    (date_trunc('month', now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent') as month`);
  const week = rows[0].week;
  const day = 7 * 864e5;
  return { week, month: rows[0].month, prevWeek: new Date(week.getTime() - day), prevPrevWeek: new Date(week.getTime() - 2 * day) };
}

async function totalsFor(ids) {
  if (!ids.length) return new Map();
  const { rows } = await query("select user_id, sum(points)::int as total from point_events where voided_at is null and group_id is null and user_id = any($1) group by user_id", [ids]);
  return new Map(rows.map((r) => [r.user_id, r.total]));
}

export async function titlesFor(ids) {
  const t = await totalsFor(ids);
  return new Map(ids.map((id) => [id, { total: t.get(id) || 0, title: titleFor(t.get(id) || 0) }]));
}

export async function buildRating({ davr, groupId, page, meId }) {
  const s = await periodStarts();
  const from = davr === "hafta" ? s.week : davr === "oy" ? s.month : null;
  const rows = await ranking(from, groupId);
  const pageSize = 50;
  const slice = rows.slice(page * pageSize, (page + 1) * pageSize);
  const me = rows.find((r) => r.id === meId) || null;
  const ids = [...new Set([...slice.map((r) => r.id), ...(me ? [me.id] : [])])];
  const titles = await titlesFor(ids);
  let prev = new Map();
  if (davr === "hafta") prev = new Map((await ranking(s.prevWeek, groupId, s.week)).map((r) => [r.id, r.points]));
  const shape = (r) => ({ id: r.id, name: r.name, username: r.username, avatarV: r.avatar_version, place: r.place, points: r.points, title: titles.get(r.id).title,
    delta: davr === "hafta" ? r.points - (prev.get(r.id) || 0) : null });
  return { rows: slice.map(shape), me: me ? shape(me) : null, total: rows.length, page, pageSize };
}

// Hafta yakuni: o'tgan haftaning birinchi uchligi va eng ko'p o'sgan
export async function lastWeekSummary(groupId) {
  const s = await periodStarts();
  const last = await ranking(s.prevWeek, groupId, s.week);
  const before = new Map((await ranking(s.prevPrevWeek, groupId, s.prevWeek)).map((r) => [r.id, r.points]));
  const top3 = last.filter((r) => r.place <= 3).map((r) => ({ name: r.name, username: r.username, place: r.place, points: r.points }));
  let best = null;
  for (const r of last) {
    const growth = r.points - (before.get(r.id) || 0);
    if (growth > 0 && (!best || growth > best.growth)) best = { name: r.name, username: r.username, growth };
  }
  return { top3, mostImproved: best };
}
