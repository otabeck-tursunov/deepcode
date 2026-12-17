import { Router } from "express";
import { z } from "zod";
import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";
import { loadContent } from "../services/content.js";
import { newCode } from "./groups.js";
import { assignmentState, groupAssignments, loadUserData, syncAssignmentPoints } from "../services/assignments.js";
import { pathFor } from "../services/progress.js";
import { titlesFor } from "../services/rating.js";

export const teacherRouter = Router();
teacherRouter.use(requireAuth, (req, res, next) => (["teacher", "admin"].includes(req.user.role) ? next() : res.status(403).json({ error: "Faqat ustoz uchun" })));

const OK = "(status = 'accepted' or (status = 'pending' and browser_status = 'accepted'))";
const notFound = (res) => res.status(404).json({ error: "Topilmadi" });

// Ustoz faqat o'z guruhini ko'radi: begona guruh uchun 404 (mavjudligi ham bildirilmaydi)
async function ownGroup(req, res, next) {
  const { rows } = await query("select * from groups where id = $1 and teacher_id = $2", [Number(req.params.gid) || 0, req.user.id]);
  if (!rows[0]) return notFound(res);
  req.group = rows[0];
  next();
}
// O'quvchi shu guruh a'zosi bo'lishi shart. Mustaqil o'rganuvchi yoki boshqa guruh a'zosi — 404
async function groupMember(req, res, next) {
  const { rows } = await query(
    "select u.*, m.joined_at from users u join group_members m on m.user_id = u.id where m.group_id = $1 and u.username = $2", [req.group.id, String(req.params.username).toLowerCase()]);
  if (!rows[0]) return notFound(res);
  req.student = rows[0];
  next();
}

const itemTitle = (i) => (i.kind === "problem" ? loadContent().bySlug.get(i.ref)?.title : loadContent().steps.find((x) => x.id === i.ref)?.title) ?? i.ref;
const groupInfo = (g) => ({ id: g.id, name: g.name, language: g.language, joinCode: g.join_code, isOpen: g.is_open, archived: !!g.archived_at });

// ---------- guruhlar ----------
teacherRouter.get("/groups", async (req, res) => {
  const { rows } = await query(
    `select g.*, (select count(*)::int from group_members m where m.group_id = g.id) as members,
            (select count(*)::int from assignments a where a.group_id = g.id) as assignments
       from groups g where g.teacher_id = $1 and g.archived_at is null order by g.id`, [req.user.id]);
  res.json({ groups: rows.map((g) => ({ ...groupInfo(g), members: g.members, assignments: g.assignments })) });
});

teacherRouter.post("/groups", async (req, res) => {
  const p = z.object({ name: z.string().trim().min(1, "Guruh nomi kerak").max(60), language: z.enum(["python", "javascript"]).nullable().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  for (let i = 0; i < 5; i++) {
    try {
      const { rows } = await query("insert into groups (teacher_id, name, language, join_code) values ($1,$2,$3,$4) returning *", [req.user.id, p.data.name, p.data.language ?? null, newCode()]);
      return res.status(201).json({ group: groupInfo(rows[0]) });
    } catch (e) { if (e.code !== "23505") throw e; }
  }
  res.status(500).json({ error: "Kod yaratilmadi" });
});

teacherRouter.get("/groups/:gid", ownGroup, async (req, res) => {
  const g = req.group;
  const members = (await query(
    `select u.id, u.name, u.username, u.avatar_version, m.joined_at,
            greatest((select max(created_at) from submissions s where s.user_id = u.id),
                     (select max(reviewed_at) from card_reviews r where r.user_id = u.id),
                     (select max(finished_at) from quiz_results q where q.user_id = u.id)) as last_active
       from group_members m join users u on u.id = m.user_id where m.group_id = $1 order by lower(u.name)`, [g.id])).rows;
  const titles = await titlesFor(members.map((m) => m.id));
  res.json({
    group: groupInfo(g),
    members: members.map((m) => ({ id: m.id, name: m.name, username: m.username, avatarV: m.avatar_version, joinedAt: m.joined_at, lastActive: m.last_active, title: titles.get(m.id).title })),
    assignments: (await groupAssignments(g.id)).map((a) => ({ id: a.id, title: a.title, note: a.note, dueAt: a.due_at, items: a.items.map((i) => ({ ...i, title: itemTitle(i) })) })),
  });
});

// nom, til, havolani yopish/ochish, havolani yangilash, arxivlash
teacherRouter.patch("/groups/:gid", ownGroup, async (req, res) => {
  const p = z.object({ name: z.string().trim().min(1).max(60).optional(), language: z.enum(["python", "javascript"]).nullable().optional(), isOpen: z.boolean().optional(), rotate: z.literal(true).optional(), archive: z.literal(true).optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const sets = [], vals = [];
  const set = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
  if (p.data.name) set("name", p.data.name);
  if ("language" in p.data) set("language", p.data.language);
  if ("isOpen" in p.data) set("is_open", p.data.isOpen);
  if (p.data.rotate) set("join_code", newCode());
  if (p.data.archive) sets.push("archived_at = now()");
  if (!sets.length) return res.json({ group: groupInfo(req.group) });
  vals.push(req.group.id);
  const { rows } = await query(`update groups set ${sets.join(", ")} where id = $${vals.length} returning *`, vals);
  res.json({ group: groupInfo(rows[0]) });
});

teacherRouter.delete("/groups/:gid/members/:username", ownGroup, groupMember, async (req, res) => {
  await query("delete from group_members where group_id = $1 and user_id = $2", [req.group.id, req.student.id]);
  res.json({ ok: true });
});

// Parolni unutgan guruh o'quvchisiga vaqtidagi parol (bir marta ko'rsatiladi, eski kirishlar bekor)
teacherRouter.post("/groups/:gid/students/:username/temp-password", ownGroup, groupMember, async (req, res) => {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const password = Array.from(crypto.randomBytes(10), (b) => alphabet[b % alphabet.length]).join("");
  await query("update users set password_hash = $1, token_version = token_version + 1 where id = $2", [await bcrypt.hash(password, 10), req.student.id]);
  res.json({ username: req.student.username, password });
});

// ---------- vazifalar ----------
const itemSchema = z.object({ kind: z.enum(["step", "problem", "deck"]), ref: z.string().max(80) });
teacherRouter.post("/groups/:gid/assignments", ownGroup, async (req, res) => {
  const p = z.object({
    title: z.string().trim().min(1, "Vazifa nomi kerak").max(80), note: z.string().trim().max(500).nullable().optional(),
    dueAt: z.string().datetime({ offset: true }).nullable().optional(), items: z.array(itemSchema).min(1, "Kamida bitta element tanlang").max(30),
  }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const { bySlug, steps } = loadContent();
  for (const it of p.data.items) {
    const ok = it.kind === "problem" ? bySlug.has(it.ref) : steps.some((s) => s.id === it.ref);
    if (!ok) return res.status(400).json({ error: `Noto'g'ri element: ${it.ref}` });
  }
  const a = (await query("insert into assignments (group_id, title, note, due_at) values ($1,$2,$3,$4) returning *", [req.group.id, p.data.title, p.data.note || null, p.data.dueAt ?? null])).rows[0];
  for (const [i, it] of p.data.items.entries()) await query("insert into assignment_items (assignment_id, kind, ref, position) values ($1,$2,$3,$4)", [a.id, it.kind, it.ref, i]);
  res.status(201).json({ assignment: { id: a.id, title: a.title } });
});

teacherRouter.delete("/groups/:gid/assignments/:aid", ownGroup, async (req, res) => {
  const r = await query("delete from assignments where id = $1 and group_id = $2", [Number(req.params.aid) || 0, req.group.id]);
  if (!r.rowCount) return notFound(res);
  res.json({ ok: true });
});

// Jadval: qatorda o'quvchi, ustunda vazifa. ✓ muddatida (oldin bajarilgani ham), ✓ kech, urinishlar, — boshlamagan
teacherRouter.get("/groups/:gid/table", ownGroup, async (req, res) => {
  await syncAssignmentPoints(req.group.id);
  const members = (await query("select u.id, u.name, u.username, u.avatar_version from group_members m join users u on u.id = m.user_id where m.group_id = $1 order by lower(u.name)", [req.group.id])).rows;
  const assignments = await groupAssignments(req.group.id);
  const data = await loadUserData(members.map((m) => m.id));
  const langs = req.group.language ? [req.group.language] : null;
  const { bySlug } = loadContent();
  res.json({
    students: members.map((m) => ({ id: m.id, name: m.name, username: m.username, avatarV: m.avatar_version })),
    assignments: assignments.map((a) => ({ id: a.id, title: a.title, dueAt: a.due_at, total: a.items.length, items: a.items.map((i) => ({ ...i, title: itemTitle(i) })) })),
    cells: Object.fromEntries(members.map((m) => [m.id, Object.fromEntries(assignments.map((a) => { const s = assignmentState(data.get(m.id), a, langs); return [a.id, { state: s.state, done: s.done, total: s.total, attempts: s.attempts }]; }))])),
  });
});

// ---------- yordam kerak ----------
teacherRouter.get("/groups/:gid/attention", ownGroup, async (req, res) => {
  const gid = req.group.id;
  const title = (slug) => loadContent().bySlug.get(slug)?.title ?? slug;
  const stuck = (await query(
    `select u.name, u.username, s.problem_slug, count(*)::int as attempts
       from submissions s join users u on u.id = s.user_id join group_members m on m.user_id = u.id and m.group_id = $1
      group by u.id, s.problem_slug
     having count(*) >= 5 and not bool_or(${OK})
      order by attempts desc`, [gid])).rows.map((r) => ({ name: r.name, username: r.username, problem: r.problem_slug, title: title(r.problem_slug), attempts: r.attempts }));
  const inactive = (await query(
    `select u.name, u.username, last.at, m.joined_at from group_members m join users u on u.id = m.user_id
       left join lateral (select greatest((select max(created_at) from submissions s where s.user_id = u.id),
                                          (select max(reviewed_at) from card_reviews r where r.user_id = u.id),
                                          (select max(finished_at) from quiz_results q where q.user_id = u.id)) as at) last on true
      where m.group_id = $1 and coalesce(last.at, m.joined_at) < now() - interval '5 days' order by coalesce(last.at, m.joined_at)`, [gid])).rows
    .map((r) => ({ name: r.name, username: r.username, days: Math.floor((Date.now() - new Date(r.at || r.joined_at).getTime()) / 864e5), never: !r.at }));
  // 10.3: Medium/Hard masalada bir xil kod — qaror ustozniki, ball avtomatik olinmaydi
  const similar = (await query(
    `select s.problem_slug, array_agg(distinct u.name order by u.name) as names
       from submissions s join users u on u.id = s.user_id join group_members m on m.user_id = u.id and m.group_id = $1
      where s.code_hash is not null and s.status = 'accepted'
      group by s.problem_slug, s.code_hash having count(distinct s.user_id) > 1`, [gid])).rows.map((r) => ({ problem: r.problem_slug, title: title(r.problem_slug), names: r.names }));
  res.json({ stuck, inactive, similar });
});

// ---------- o'quvchi sahifasi ----------
teacherRouter.get("/groups/:gid/students/:username", ownGroup, groupMember, async (req, res) => {
  const u = req.student;
  const language = req.group.language || u.language || "python";
  const path = await pathFor(u, language);
  const { bySlug } = loadContent();
  const subs = (await query("select id, problem_slug, language, browser_status, status, created_at from submissions where user_id = $1 order by id desc limit 60", [u.id])).rows;
  const solved = (await query(`select count(distinct problem_slug)::int n from submissions where user_id = $1 and ${OK}`, [u.id])).rows[0].n;
  const { total, title } = (await titlesFor([u.id])).get(u.id);
  res.json({
    user: { id: u.id, name: u.name, username: u.username, bio: u.bio ?? "", avatarV: u.avatar_version, title, totalPoints: total, joinedAt: u.joined_at, hasTelegram: !!u.telegram_id },
    language, solved,
    steps: path.steps.map((s) => ({ id: s.id, title: s.title, lessonDone: s.lessonDone, cards: s.cards, problems: s.problems, test: s.test, completed: s.completed })),
    submissions: subs.map((s) => ({ id: s.id, problem: s.problem_slug, title: bySlug.get(s.problem_slug)?.title ?? s.problem_slug, language: s.language, browserStatus: s.browser_status, status: s.status, createdAt: s.created_at })),
  });
});

// Kod faqat shu guruh a'zosining yuborilgan yechimidan beriladi
teacherRouter.get("/groups/:gid/students/:username/submissions/:id", ownGroup, groupMember, async (req, res) => {
  const { rows } = await query("select id, problem_slug, language, code, browser_status, status, created_at from submissions where id = $1 and user_id = $2", [Number(req.params.id) || 0, req.student.id]);
  if (!rows[0]) return notFound(res);
  const p = loadContent().bySlug.get(rows[0].problem_slug);
  res.json({ submission: { id: rows[0].id, problem: rows[0].problem_slug, title: p?.title ?? rows[0].problem_slug, language: rows[0].language, code: rows[0].code, browserStatus: rows[0].browser_status, status: rows[0].status, createdAt: rows[0].created_at, fn: p?.fn?.[rows[0].language] } });
});
