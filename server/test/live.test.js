import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { io as connect } from "socket.io-client";

process.env.LIVE_REVEAL_PAUSE_MS = "80";
process.env.LIVE_HOST_AWAY_MS = "400";
const { pointsFor, rankPlayers } = await import("../src/services/liveRoom.js");

test("Ball formulasi: 500 + round(500 * (1 - ms / limit))", () => {
  assert.equal(pointsFor(true, 0, 20000), 1000);
  assert.equal(pointsFor(true, 20000, 20000), 500);
  assert.equal(pointsFor(true, 10000, 20000), 750);
  assert.equal(pointsFor(true, 99999, 20000), 500, "limitdan oshmaydi");
  assert.equal(pointsFor(false, 100, 20000), 0);
});

test("Tartib: teng ballda to'g'ri javobi ko'p, keyin vaqti kam yuqorida", () => {
  const P = (name, score, correct, ms) => ({ name, score, correct, ms });
  const r = rankPlayers([P("c", 1000, 1, 500), P("a", 1500, 2, 900), P("b", 1500, 2, 400), P("d", 1000, 2, 900), P("e", 1000, 2, 900)]);
  assert.deepEqual(r.map((x) => x.player.name), ["b", "a", "d", "e", "c"]);
  assert.deepEqual(r.map((x) => x.place), [1, 2, 3, 3, 5], "to'liq teng bo'lsa teng o'rin");
});

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("Jonli quiz: 10 o'yinchili sinf simulyatsiyasi, qayta ulanish, ikki oyna, ustoz ketishi, duel", { skip, timeout: 120_000 }, async () => {
  const { createApp } = await import("../src/app.js");
  const { attachLive } = await import("../src/sockets/live.js");
  const { query, db } = await import("../src/db/pool.js");
  const { loadContent } = await import("../src/services/content.js");

  const server = http.createServer(createApp());
  const ioServer = attachLive(server);
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const tag = "lv" + Math.floor(Math.random() * 1e8);
  const sockets = [];
  const userIds = [];

  async function signup(name) {
    const res = await fetch(base + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, password: "parol12345" }) });
    const body = await res.json();
    userIds.push(body.user.id);
    return { id: body.user.id, name, cookie: res.headers.get("set-cookie").split(";")[0] };
  }
  const open = (u) => new Promise((resolve, reject) => {
    const s = connect(base, { extraHeaders: { cookie: u.cookie }, transports: ["websocket"], forceNew: true });
    s.on("connect", () => resolve(s)); s.on("connect_error", reject);
    sockets.push(s);
  });
  const ask = (s, ev, data) => new Promise((r) => s.emit(ev, data, r));
  const waitFor = (s, ev, pred = () => true, ms = 15_000, label = "") => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${ev} kelmadi ${label}`)), ms);
    const h = (p) => { if (pred(p)) { clearTimeout(t); s.off(ev, h); resolve(p); } };
    s.on(ev, h);
  });

  try {
    const teacher = await signup(`${tag}.ustoz`);
    await query("update users set role = 'teacher' where id = $1", [teacher.id]);
    const students = [];
    for (let i = 0; i < 10; i++) students.push(await signup(`${tag}.o${i}`));
    const outsider = await signup(`${tag}.begona`);
    const g = (await query("insert into groups (teacher_id, name, join_code) values ($1,'Sinov sinfi',$2) returning id", [teacher.id, tag.slice(2, 8).toUpperCase().padEnd(6, "X")])).rows[0];
    for (const s of students) await query("insert into group_members (group_id, user_id) values ($1,$2)", [g.id, s.id]);

    const quiz = loadContent().quizzes.find((q) => q.slug === "jonli-python-1");
    const total = quiz.questions.length;

    // ---- sinf ----
    const ts = await open(teacher);
    const created = await ask(ts, "room:create", { quizSlug: quiz.slug, mode: "class", groupId: g.id });
    assert.match(created.code, /^[A-HJKMNP-Z2-9]{6}$/);
    const code = created.code;

    const ss = [];
    for (const s of students) { const sock = await open(s); assert.equal((await ask(sock, "room:join", { code })).ok, true); ss.push(sock); }
    const out = await open(outsider);
    assert.match((await ask(out, "room:join", { code })).error, /guruh/);
    const hostState = await new Promise((r) => { ts.once("room:state", r); ts.emit("room:join", { code }); });
    assert.equal(hostState.players.length, 10);
    assert.equal(hostState.role, "host");

    assert.match((await ask(ss[0], "room:start", {})).error, /egasi/, "o'yinchi boshlay olmaydi");
    const shown = ss.map((s) => waitFor(s, "question:show"));
    assert.equal((await ask(ts, "room:start", {})).ok, true);
    let q = await shown[0];
    assert.ok(!("correct" in q) && !JSON.stringify(q).includes("explanation"), "to'g'ri javob yuborilmaydi");
    assert.equal(q.total, total);

    let refreshed = false;
    for (let qi = 0; qi < total; qi++) {
      const real = quiz.questions[qi];
      const reveals = ss.map((s, i) => waitFor(s, "question:reveal", () => true, 15000, `o${i} q${qi}`));
      const hostReveal = waitFor(ts, "question:reveal", () => true, 15000, `ustoz q${qi}`);
      if (qi === 3 && !refreshed) {
        // 0-o'yinchi sahifani yangilaydi: eski ulanish uziladi, yangisi ball bilan qaytadi
        const scoreBefore = (await ask(ss[0], "room:join", { code })).ok && null;
        ss[0].disconnect();
        const back = await open(students[0]);
        const st = await new Promise((r) => { back.once("room:state", r); back.emit("room:join", { code }); });
        assert.equal(st.status, "question");
        assert.ok(st.me.score > 0, "ball saqlanib qolgan");
        assert.ok(st.question.remainingMs > 0 && st.question.remainingMs <= st.question.limitMs);
        assert.ok(!JSON.stringify(st).includes('"correct"'));
        reveals[0].catch(() => {}); ss[0] = back; reveals[0] = waitFor(back, "question:reveal", () => true, 15000, "o0 yangi ulanish"); refreshed = true; void scoreBefore;
      }
      const answer = async (i) => {
        const right = (i + qi) % 3 !== 0;
        const choice = right ? real.correct : (real.correct + 1) % real.options.length;
        const r = await ask(ss[i], "answer:submit", { questionId: real.id, choice });
        assert.equal(r.ok, true, `javob qabul qilinmadi: ${JSON.stringify(r)}`);
        return choice;
      };
      if (qi === 0) { // bir savolga ikkinchi marta javob berib bo'lmaydi (boshqalar hali javob bermagan paytda tekshiramiz)
        const c = await answer(1);
        assert.match((await ask(ss[1], "answer:submit", { questionId: real.id, choice: c })).error, /bir marta/i);
        await Promise.all(ss.map((_, i) => (i === 1 ? null : answer(i))));
      } else await Promise.all(ss.map((_, i) => answer(i)));
      const rv = await reveals[0];
      await hostReveal;
      if (qi === 5) { // oshkor qilish bosqichida sahifa yangilansa, savol matni va oshkor ma'lumot qaytadi
        const again = await open(students[2]);
        const st = await new Promise((r) => { again.once("room:state", r); again.emit("room:join", { code }); });
        assert.equal(st.status, "reveal");
        assert.equal(st.question.id, real.id, "savol matni bor");
        assert.equal(st.reveal.correct, real.correct);
        assert.equal(st.reveal.myScore, st.me.score);
        ss[2].disconnect(); ss[2] = again;
      }
      assert.equal(rv.correct, real.correct);
      assert.ok(rv.top5.length <= 5 && Array.isArray(rv.counts) && rv.counts.length === real.options.length);
      assert.ok(Number.isInteger(rv.myPlace));
      if (qi < total - 1) {
        const next = ss.map((s) => waitFor(s, "question:show"));
        assert.equal((await ask(ts, "room:next", {})).ok, true);
        q = await next[0];
        assert.equal(q.index, qi + 1);
      }
    }
    const fin = ss.map((s, i) => waitFor(s, "room:finished", () => true, 15000, `sinf o${i}`));
    assert.equal((await ask(ts, "room:next", {})).ok, true);
    const results = await Promise.all(fin);
    assert.equal(results[0].places.length, 10);
    assert.ok(results.every((r) => r.places.filter((p) => p.isMe).length === 1));
    assert.ok(results.some((r) => r.mistakes.length > 0));

    const ses = (await query("select * from quiz_sessions where group_id = $1 and mode = 'class'", [g.id])).rows;
    assert.equal(ses.length, 1);
    assert.equal((await query("select count(*)::int n from quiz_results where session_id = $1", [ses[0].id])).rows[0].n, 10);
    const part = (await query("select count(*)::int n, sum(points)::int s from point_events where group_id = $1 and source = 'class_quiz' and ref like '%qatnashdi'", [g.id])).rows[0];
    assert.equal(part.n, 10); assert.equal(part.s, 50, "qatnashgan 10 kishiga 5 balldan");
    const bonus = (await query("select coalesce(sum(points),0)::int s, count(*)::int n from point_events where group_id = $1 and ref like '%orin'", [g.id])).rows[0];
    // 1, 2, 3-o'rin: 15 + 10 + 5. Teng o'rin olganlar ikkalasi ham oladi (yuklama ostida ms aynan teng chiqishi mumkin)
    const podium = results[0].places.filter((p) => p.place <= 3);
    const expectSum = podium.reduce((a, p) => a + { 1: 15, 2: 10, 3: 5 }[p.place], 0);
    assert.equal(bonus.n, podium.length); assert.equal(bonus.s, expectSum);
    assert.ok(podium.length >= 3 && podium.some((p) => p.place === 1));
    assert.equal((await query("select count(*)::int n from point_events where source = 'class_quiz' and group_id is null and user_id = any($1)", [userIds])).rows[0].n, 0, "umumiy reytingga tushmaydi");
    assert.ok((await query("select count(*)::int n from card_states where user_id = any($1) and card_id like 'quiz:%'", [students.map((s) => s.id)])).rows[0].n > 0, "xatolar kartochkaga aylandi");

    // ---- ikki oynada ochilgan akkaunt: oxirgisi ishlaydi ----
    const dA = await signup(`${tag}.da`), dB = await signup(`${tag}.db`);
    const a1 = await open(dA);
    const dc = (await ask(a1, "room:create", { quizSlug: "jonli-python-2", mode: "duel" })).code;
    const replaced = waitFor(a1, "room:replaced");
    const a2 = await open(dA);
    assert.equal((await ask(a2, "room:join", { code: dc })).ok, true);
    await replaced;
    const b = await open(dB);
    assert.equal((await ask(b, "room:join", { code: dc })).ok, true);
    assert.match((await ask(b, "room:start", {})).error, /egasi/);

    // ---- duel: o'zi o'tadi, ball yo'q, g'alaba hisoblanadi ----
    const duel = quiz2(loadContent().quizzes.find((x) => x.slug === "jonli-python-2"));
    function quiz2(x) { return x; }
    const finA = waitFor(a2, "room:finished", () => true, 30000, "duel A"), finB = waitFor(b, "room:finished", () => true, 30000, "duel B");
    const shownA = [], shownB = [];
    a2.on("question:show", (p) => shownA.push(p)); b.on("question:show", (p) => shownB.push(p));
    const until = async (fn) => { for (let i = 0; i < 400 && !fn(); i++) await new Promise((r) => setTimeout(r, 25)); assert.ok(fn(), "kutilgan holat kelmadi"); };
    assert.equal((await ask(a2, "room:start", {})).ok, true);
    for (let qi = 0; qi < duel.questions.length; qi++) {
      const real = duel.questions[qi];
      await until(() => shownA.some((p) => p.index === qi) && shownB.some((p) => p.index === qi));
      await ask(a2, "answer:submit", { questionId: real.id, choice: real.correct });   // A hamma savolga to'g'ri
      const choice = qi % 2 === 0 ? real.correct : (real.correct + 1) % real.options.length; // B yarmiga to'g'ri
      await ask(b, "answer:submit", { questionId: real.id, choice });
    }
    const [rA, rB] = await Promise.all([finA, finB]);
    assert.equal(rA.places.find((p) => p.isMe).place, 1);
    assert.equal(rB.mistakes.length, 5, "B yarmiga xato qilgan: xatolar ro'yxati keldi");
    assert.equal(rA.mistakes.length, 0, "duelda xona egasi ham o'z natijasini oladi");
    assert.equal(rB.places.find((p) => p.isMe).place, 2);
    assert.equal((await query("select count(*)::int n from point_events where user_id = any($1)", [[dA.id, dB.id]])).rows[0].n, 0, "duelga ball berilmaydi");
    const wins = await fetch(`${base}/api/users/${dA.name.toLowerCase().replace(/\./g, ".")}`, { headers: { cookie: dA.cookie } });
    const winsBody = await wins.json();
    assert.equal(winsBody.wins, 1);

    // ---- ustoz ketsa, 2 daqiqadan (sinovda 0,4 s) keyin o'yin tugaydi va natija saqlanadi ----
    const t2 = await open(teacher);
    const c2 = (await ask(t2, "room:create", { quizSlug: "jonli-python-3", mode: "class", groupId: g.id })).code;
    const pl = [await open(students[0]), await open(students[1])];
    for (const s of pl) await ask(s, "room:join", { code: c2 });
    await ask(t2, "room:start", {});
    const awayFin = waitFor(pl[0], "room:finished", () => true, 15000, "ustoz ketdi");
    t2.disconnect();
    const f = await awayFin;
    assert.equal(f.reason, "host_away");
    assert.equal((await query("select count(*)::int n from quiz_sessions where quiz_slug = 'jonli-python-3' and host_id = $1", [teacher.id])).rows[0].n, 1);
  } finally {
    for (const s of sockets) s.disconnect();
    await query("delete from groups where name = 'Sinov sinfi' and teacher_id = any($1)", [userIds]);
    await query("delete from quiz_sessions where host_id = any($1)", [userIds]);
    await query("delete from users where id = any($1)", [userIds]);
    ioServer.close();
    server.closeAllConnections?.();
    await db().end();
  }
});
