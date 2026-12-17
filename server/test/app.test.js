import test from "node:test";
import assert from "node:assert/strict";
import { createApp, CSP } from "../src/app.js";
import { loadContent, publicProblem } from "../src/services/content.js";
import { toLogin } from "../src/services/translit.js";
import { streaks, tashkentDay } from "../src/services/streak.js";

let server, base;
test.before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

test("worker fayllari o'z CSP sarlavhasi bilan beriladi", async () => {
  const js = await fetch(base + "/runner/js-worker.js");
  assert.equal(js.headers.get("content-security-policy"), CSP.js);
  assert.match(js.headers.get("content-security-policy"), /connect-src 'none'/);
  const py = await fetch(base + "/runner/py-worker.js");
  assert.match(py.headers.get("content-security-policy"), /default-src 'none'/);
});

test("secret testlar va yechim ommaviy API javobida yo'q", async () => {
  const { problems } = loadContent();
  for (const p of problems) {
    const pub = publicProblem(p, { withStatement: true });
    assert.ok(!pub.tests.some((t) => t.secret));
    assert.ok(!("solution" in pub));
    assert.ok(pub.secretCount >= 2);
    const secrets = p.tests.filter((t) => t.secret);
    const json = JSON.stringify(pub);
    for (const s of secrets) assert.ok(!json.includes(JSON.stringify(s)), p.slug);
  }
  const res = await fetch(base + "/api/problems/" + problems.find((p) => p.step === "asoslar").slug.replace(/^/, ""));
  // bazasiz muhitda anonim so'rov DB'ga tegmaydi
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.ok(!text.includes('"secret"') && !text.includes("solution"));
});

test("1-qadamdan tashqari masala anonim ochilmaydi", async () => {
  const p = loadContent().problems.find((x) => x.step !== "asoslar");
  assert.equal((await fetch(`${base}/api/problems/${p.slug}`)).status, 401);
  assert.equal((await fetch(`${base}/api/problems/${p.slug}/solution`)).status, 401);
});

test("login tarjimasi", () => {
  assert.equal(toLogin("O'tkir"), "otkir");
  assert.equal(toLogin("Шахзод"), "shahzod");
  assert.equal(toLogin("Ali Karimov"), "ali.karimov");
});

test("streak: bugun hech narsa bo'lmasa uzilmaydi", () => {
  const d = (day, solved = 1) => ({ day, solved, cards: 0, quizzes: 0 });
  assert.deepEqual(streaks([d("2026-12-14"), d("2026-12-15")], "2026-12-16"), { current: 2, longest: 2 });
  assert.equal(streaks([d("2026-12-13")], "2026-12-16").current, 0);
  assert.equal(streaks([{ day: "2026-12-16", solved: 0, cards: 10, quizzes: 0 }], "2026-12-16").current, 1);
});

test("23:59 dagi ish Toshkent kuniga yoziladi", () => {
  assert.equal(tashkentDay(new Date("2026-12-16T18:59:00Z")), "2026-12-16"); // 23:59 Toshkent
  assert.equal(tashkentDay(new Date("2026-12-16T19:00:00Z")), "2026-12-17"); // 00:00 Toshkent
});
