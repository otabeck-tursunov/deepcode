// Ustoz paneli: guruh, vazifa, jadval, "yordam kerak", ruxsatlar (404), eslatmalar. Haqiqiy PostgreSQL kerak.
import test from "node:test";
import assert from "node:assert/strict";

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("Ustoz paneli va eslatmalar", { skip, timeout: 60_000 }, async () => {
  const { createApp } = await import("../src/app.js");
  const { query, db } = await import("../src/db/pool.js");
  const { runReminders } = await import("../src/services/reminders.js");
  const server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://localhost:${server.address().port}`;
  const tag = "ut" + Math.floor(Math.random() * 1e8);
  const ids = [];

  const call = async (method, path, body, cookie = "") => {
    const res = await fetch(base + "/api" + path, { method, headers: { "Content-Type": "application/json", cookie }, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, body: await res.json().catch(() => ({})), cookie: (res.headers.get("set-cookie") || "").split(";")[0] };
  };
  const signup = async (name, role) => {
    const r = await call("POST", "/auth/register", { name: `${tag}.${name}`, password: "parol12345" });
    ids.push(r.body.user.id);
    if (role) await query("update users set role = $1 where id = $2", [role, r.body.user.id]);
    return { ...r.body.user, cookie: r.cookie };
  };
  const solve = (userId, slug, ago = 0, lang = "python") => query("insert into submissions (user_id, problem_slug, language, code, browser_status, status, created_at) values ($1,$2,$3,'x','accepted','accepted', now() - $4::interval)", [userId, slug, lang, `${ago} hours`]);
  const fail = (userId, slug, n) => Promise.all(Array.from({ length: n }, () => query("insert into submissions (user_id, problem_slug, language, code, browser_status, status) values ($1,$2,'python','x','wrong_answer','wrong_answer')", [userId, slug])));

  try {
    const t1 = await signup("ustoz1", "teacher"), t2 = await signup("ustoz2", "teacher");
    const s1 = await signup("o1"), s2 = await signup("o2"), s3 = await signup("o3"), solo = await signup("mustaqil");

    // rol: oddiy o'quvchi ustoz API'siga kira olmaydi
    assert.equal((await call("GET", "/teacher/groups", null, s1.cookie)).status, 403);

    // guruh ochish va qo'shilish
    const g = (await call("POST", "/teacher/groups", { name: "Sinov guruhi " + tag, language: "python" }, t1.cookie)).body.group;
    assert.match(g.joinCode, /^[A-HJKMNP-Z2-9]{6}$/);
    for (const s of [s1, s2, s3]) assert.equal((await call("POST", "/groups/join", { code: g.joinCode }, s.cookie)).status, 200);
    const gid = g.id;

    // vazifalar: bitta masala (muddati ertaga) va muddati o'tgan
    const tomorrow = new Date(Date.now() + 24 * 3600_000).toISOString();
    const yesterday = new Date(Date.now() - 24 * 3600_000).toISOString();
    const a1 = (await call("POST", `/teacher/groups/${gid}/assignments`, { title: "Birinchi masala", dueAt: tomorrow, items: [{ kind: "problem", ref: "ikki-son-yigindisi" }] }, t1.cookie)).body.assignment;
    const a2 = (await call("POST", `/teacher/groups/${gid}/assignments`, { title: "Kechiktirilgan", dueAt: yesterday, items: [{ kind: "problem", ref: "turtburchak-yuzi" }] }, t1.cookie)).body.assignment;
    assert.equal((await call("POST", `/teacher/groups/${gid}/assignments`, { title: "X", items: [{ kind: "problem", ref: "yo'q-masala" }] }, t1.cookie)).status, 400);
    assert.equal((await call("POST", `/teacher/groups/${gid}/assignments`, { title: "X", items: [] }, t1.cookie)).status, 400);

    await solve(s1.id, "ikki-son-yigindisi", 240);   // vazifa berilishidan oldin yechgan: muddatida hisoblanadi
    await solve(s1.id, "turtburchak-yuzi", 0);       // muddat o'tgandan keyin: kech
    await fail(s2.id, "ikki-son-yigindisi", 5);      // boshlagan, bajarmagan, 5 urinish
    const table = (await call("GET", `/teacher/groups/${gid}/table`, null, t1.cookie)).body;
    const cell = (u, a) => table.cells[u.id][a.id];
    assert.equal(cell(s1, a1).state, "ontime", "oldin yechilgani ham muddatida");
    assert.equal(cell(s1, a2).state, "late");
    assert.equal(cell(s2, a1).state, "partial");
    assert.equal(cell(s2, a1).attempts, 5);
    assert.equal(cell(s3, a1).state, "none");
    assert.equal(table.students.length, 3);

    // 15 ball: faqat muddatida bajarilgan vazifa, faqat guruh reytingiga, bir marta
    const pts = async () => (await query("select user_id, group_id, points from point_events where source = 'assignment' and user_id = any($1)", [ids])).rows;
    let rows = await pts();
    assert.deepEqual(rows.map((r) => [r.user_id, r.group_id, r.points]), [[s1.id, gid, 15]]);
    await call("GET", `/teacher/groups/${gid}/table`, null, t1.cookie);
    assert.equal((await pts()).length, 1, "ikkinchi marta ball tushmaydi");
    const rating = (await call("GET", `/rating?davr=umumiy&guruh=${gid}`, null, s1.cookie)).body;
    assert.equal(rating.me.points, 15);
    assert.equal((await call("GET", "/rating?davr=umumiy&guruh=hamma", null, s1.cookie)).body.me, null, "umumiy reytingga kirmaydi");

    // yordam kerak: 5 marta yiqilgan va 5 kun faol bo'lmagan
    await query("update group_members set joined_at = now() - interval '6 days' where group_id = $1 and user_id = $2", [gid, s3.id]);
    const att = (await call("GET", `/teacher/groups/${gid}/attention`, null, t1.cookie)).body;
    assert.ok(att.stuck.some((x) => x.username === s2.username && x.attempts === 5), "5 marta yiqilgan");
    assert.ok(att.inactive.some((x) => x.username === s3.username), "5 kun faol emas");
    assert.ok(!att.inactive.some((x) => x.username === s1.username));

    // o'quvchi sahifasi va kod
    const d = (await call("GET", `/teacher/groups/${gid}/students/${s1.username}`, null, t1.cookie)).body;
    assert.equal(d.submissions.length, 2);
    const subId = d.submissions[0].id;
    const code = await call("GET", `/teacher/groups/${gid}/students/${s1.username}/submissions/${subId}`, null, t1.cookie);
    assert.equal(code.status, 200);
    assert.equal(code.body.submission.code, "x");

    // ---- ruxsatlar: begona ustoz va mustaqil o'rganuvchi uchun 404 ----
    for (const path of [`/teacher/groups/${gid}`, `/teacher/groups/${gid}/table`, `/teacher/groups/${gid}/attention`, `/teacher/groups/${gid}/students/${s1.username}`, `/teacher/groups/${gid}/students/${s1.username}/submissions/${subId}`])
      assert.equal((await call("GET", path, null, t2.cookie)).status, 404, `boshqa ustoz: ${path}`);
    assert.equal((await call("PATCH", `/teacher/groups/${gid}`, { archive: true }, t2.cookie)).status, 404);
    assert.equal((await call("POST", `/teacher/groups/${gid}/assignments`, { title: "x", items: [{ kind: "step", ref: "sikl" }] }, t2.cookie)).status, 404);
    assert.equal((await call("DELETE", `/teacher/groups/${gid}/assignments/${a1.id}`, null, t2.cookie)).status, 404);
    // mustaqil o'rganuvchining kodi hech kimga ko'rinmaydi
    await solve(solo.id, "ikki-son-yigindisi");
    const soloSub = (await query("select id from submissions where user_id = $1", [solo.id])).rows[0].id;
    assert.equal((await call("GET", `/teacher/groups/${gid}/students/${solo.username}`, null, t1.cookie)).status, 404);
    assert.equal((await call("GET", `/teacher/groups/${gid}/students/${solo.username}/submissions/${soloSub}`, null, t1.cookie)).status, 404);
    // boshqa o'quvchining yechimi id bilan so'ralsa ham
    const s2sub = (await query("select id from submissions where user_id = $1 limit 1", [s2.id])).rows[0].id;
    assert.equal((await call("GET", `/teacher/groups/${gid}/students/${s1.username}/submissions/${s2sub}`, null, t1.cookie)).status, 404);

    // vaqtincha parol
    const tp = (await call("POST", `/teacher/groups/${gid}/students/${s3.username}/temp-password`, {}, t1.cookie)).body;
    assert.equal(tp.password.length, 10);
    assert.equal((await call("GET", "/auth/me", null, s3.cookie)).body.user, null, "eski kirish bekor");
    assert.equal((await call("POST", "/auth/login", { username: s3.username, password: tp.password })).status, 200);
    assert.equal((await call("POST", `/teacher/groups/${gid}/students/${solo.username}/temp-password`, {}, t1.cookie)).status, 404, "mustaqil o'quvchiga parol berib bo'lmaydi");

    // "Bugun"da o'quvchi vazifalarini ko'radi
    const today = (await call("GET", "/today", null, s2.cookie)).body;
    assert.equal(today.assignments.length, 2);
    assert.equal(today.assignments.find((x) => x.id === a1.id).state, "partial");

    // ---- eslatmalar ----
    const sent = [];
    const fake = async (chat, text) => { sent.push({ chat, text }); };
    const tgs = { s2: "9100" + Math.floor(Math.random() * 1e6), s3: "9200" + Math.floor(Math.random() * 1e6) };
    await query("update users set telegram_id = $1, language = 'python', start_step = 'asoslar' where id = $2", [tgs.s2, s2.id]);
    await query("update users set telegram_id = $1 where id = $2", [tgs.s3, s3.id]);
    const morning = new Date(Date.now()); // soat tekshiruvi uchun Toshkent 11:00
    morning.setUTCHours(6, 0, 0, 0);
    const before = await runReminders(new Date(morning.getTime() - 3600_000 * 12), fake); // tunda: kartochka eslatmasi yo'q
    assert.equal(before.cards, 0);
    // vazifa muddati: a1 ertaga (24 soatdan ozroq qoldirish uchun 5 soatga o'zgartiramiz)
    await query("update assignments set due_at = now() + interval '5 hours' where id = $1", [a1.id]);
    await runReminders(morning, fake);
    const mine = sent.filter((m) => [tgs.s2, tgs.s3].includes(m.chat));
    assert.ok(mine.some((m) => m.chat === tgs.s2 && /Birinchi masala/.test(m.text)), "tugatmagan o'quvchiga muddat eslatmasi");
    const deadlineCount = sent.filter((m) => /Birinchi masala.*muddati yaqin|muddati yaqin.*/.test(m.text) && m.text.includes("«Birinchi masala»") && [tgs.s2, tgs.s3].includes(m.chat)).length;
    assert.equal(deadlineCount, 2, "s2 va s3 ga (tugatganlarga emas)");
    // takroran yuborilmaydi
    const n = sent.length;
    await runReminders(morning, fake);
    assert.equal(sent.length, n, "bir eslatma bir marta");
    // o'chirib qo'ygan odamga yuborilmaydi
    await query("delete from notifications_sent where user_id = $1", [s2.id]);
    await query("update users set notify = false where id = $1", [s2.id]);
    const n2 = sent.length;
    await runReminders(morning, fake);
    assert.equal(sent.slice(n2).filter((m) => m.chat === tgs.s2).length, 0, "o'chirilgan eslatma yuborilmaydi");

    // havolani yopish, yangilash, arxivlash
    await call("PATCH", `/teacher/groups/${gid}`, { isOpen: false }, t1.cookie);
    assert.equal((await call("GET", `/groups/join/${g.joinCode}`)).status, 404);
    const rotated = (await call("PATCH", `/teacher/groups/${gid}`, { isOpen: true, rotate: true }, t1.cookie)).body.group;
    assert.notEqual(rotated.joinCode, g.joinCode);
    assert.equal((await call("GET", `/groups/join/${rotated.joinCode}`)).status, 200);
    assert.equal((await call("DELETE", `/teacher/groups/${gid}/assignments/${a2.id}`, null, t1.cookie)).status, 200);
    await call("PATCH", `/teacher/groups/${gid}`, { archive: true }, t1.cookie);
    assert.equal((await call("GET", "/teacher/groups", null, t1.cookie)).body.groups.length, 0);
  } finally {
    await query("delete from groups where teacher_id = any($1)", [ids]);
    await query("delete from users where id = any($1)", [ids]);
    server.close();
    await db().end();
  }
});
