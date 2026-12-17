// Haqiqiy PostgreSQL kerak: DATABASE_URL bo'lmasa o'tkazib yuboriladi.
import test from "node:test";
import assert from "node:assert/strict";

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("3-bosqich API: dars, takrorlash, kunlik quiz, qadam testi", { skip }, async () => {
  const { createApp } = await import("../src/app.js");
  const { query, db } = await import("../src/db/pool.js");
  const { dailyQuestions } = await import("../src/routes/quiz.js");
  const { tashkentDay } = await import("../src/services/dates.js");
  const server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://localhost:${server.address().port}`;
  const username = "t3.test." + Math.floor(Math.random() * 1e9);
  let cookie = "";
  const call = async (method, path, body) => {
    const res = await fetch(base + "/api" + path, { method, headers: { "Content-Type": "application/json", cookie }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
  try {
    assert.equal((await call("POST", "/auth/register", { name: username, password: "parol12345" })).status, 201);
    await call("POST", "/auth/onboarding", { language: "python", experience: "noldan" });

    // dars va yo'l
    assert.equal((await call("GET", "/lessons/asoslar?til=python")).status, 200);
    await call("POST", "/lessons/asoslar/done", { til: "python" });
    const path = (await call("GET", "/path?til=python")).body;
    assert.equal(path.steps[0].lessonDone, true);
    assert.equal(path.steps[0].current, true);

    // takrorlash: yangi kartochka kuniga 10 tagacha, faqat ochilgan qadamlardan
    const today = (await call("GET", "/cards/today")).body;
    assert.ok(today.cards.length > 0 && today.cards.length <= 10);
    assert.ok(today.cards.every((c) => c.step === "asoslar" && c.language === "python"), "faqat joriy qadam va til");
    const id = today.cards[0].id;
    const again = (await call("POST", `/cards/${id}/review`, { rating: 1 })).body;
    assert.equal(again.sameDay, true, "'Bilmadim' shu kuni qaytadi");
    const good = (await call("POST", `/cards/${today.cards[1].id}/review`, { rating: 3 })).body;
    assert.equal(good.sameDay, false, "'Bildim' keyingi kunlarga suriladi");
    const after = (await call("GET", "/cards/today")).body;
    assert.ok(after.cards.some((c) => c.id === id && c.state === "review"));
    assert.ok(!after.cards.some((c) => c.id === today.cards[1].id), "'Bildim' bugungi navbatdan chiqadi");

    // kunlik quiz: to'g'ri javob oldindan ochilmaydi, ikki marta javob berib bo'lmaydi, ball 1 tadan
    const daily = (await call("GET", "/quiz/daily")).body;
    assert.equal(daily.questions.length, 5);
    assert.ok(!JSON.stringify(daily).includes('"correct"'));
    const real = dailyQuestions(tashkentDay());
    const q0 = real[0];
    const r1 = (await call("POST", "/quiz/daily/answer", { questionId: q0.id, choice: q0.correct })).body;
    assert.equal(r1.correct, true);
    assert.equal((await call("POST", "/quiz/daily/answer", { questionId: q0.id, choice: q0.correct })).status, 409);
    const wrongQ = real[1];
    const r2 = (await call("POST", "/quiz/daily/answer", { questionId: wrongQ.id, choice: (wrongQ.correct + 1) % wrongQ.options.length })).body;
    assert.equal(r2.correct, false);
    for (const q of real.slice(2)) await call("POST", "/quiz/daily/answer", { questionId: q.id, choice: q.correct });
    const done = (await call("GET", "/quiz/daily")).body;
    assert.equal(done.done, true);
    assert.equal((await call("POST", "/quiz/daily/answer", { questionId: real[0].id, choice: 0 })).status, 409);
    const u = (await query("select id from users where username = $1", [username])).rows[0];
    const pts = (await query("select coalesce(sum(points),0)::int n from point_events where user_id = $1 and source = 'daily_quiz'", [u.id])).rows[0].n;
    assert.equal(pts, 4, "4 ta to'g'ri javob = 4 ball");
    const wrongCard = (await query("select 1 from card_states where user_id = $1 and card_id = $2", [u.id, `quiz:${wrongQ.id}`])).rowCount;
    assert.equal(wrongCard, 1, "xato savol kartochkaga aylandi");
    const ran = (await query("select count(*)::int n from quiz_results where user_id = $1", [u.id])).rows[0].n;
    assert.equal(ran, 1, "tugagan quiz hisobga yoziladi (kalendar, streak)");

    // qadam testi: hamma to'g'ri bo'lsa o'tadi, javobsiz bo'lsa yiqiladi
    const quiz = (await import("../src/services/content.js")).loadContent().quizzes.find((x) => x.slug === "test-asoslar-python");
    const fail = (await call("POST", "/steps/asoslar/test", { til: "python", answers: [] })).body;
    assert.equal(fail.passed, false);
    const pass = (await call("POST", "/steps/asoslar/test", { til: "python", answers: quiz.questions.map((q) => ({ id: q.id, choice: q.correct })) })).body;
    assert.equal(pass.passed, true);
    assert.equal(pass.percent, 100);
    const p2 = (await call("GET", "/path?til=python")).body;
    assert.equal(p2.steps[0].test.passed, true);
  } finally {
    await query("delete from users where username = $1", [username]);
    server.close();
    await db().end();
  }
});
