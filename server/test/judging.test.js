import test from "node:test";
import assert from "node:assert/strict";
import { evaluate, isSame } from "../src/services/compare.js";
import { isSame as clientIsSame } from "../../client/src/lib/runner.js";
import { titleFor } from "../src/services/points.js";
import { newCode } from "../src/routes/groups.js";
import { codeHash } from "../src/services/judging.js";
import { loadContent } from "../src/services/content.js";
import { runJob } from "../../judge/judge.mjs";

const T = (expected, extra = {}) => ({ args: [1], expected, ...extra });
const R = (i, v, extra = {}) => ({ type: "result", i, json: JSON.stringify(v), ...extra });

test("server va brauzer solishtirishi bir xil", () => {
  const cases = [[6, 6.0], [0.1 + 0.2, 0.3], [true, 1], [[1, 2], [2, 1]], [{ a: 1, b: [2] }, { b: [2], a: 1 }], [null, null], ["a", "a"], [[], {}]];
  for (const [a, b] of cases) assert.equal(isSame(a, b), clientIsSame(a, b));
  assert.equal(isSame(true, 1), false);
});

test("evaluate: hammasi to'g'ri → accepted", () => {
  assert.equal(evaluate({ status: "finished", results: [R(0, 1), R(1, 2)] }, [T(1), T(2)]).status, "accepted");
});

test("evaluate: noto'g'ri javob, secret testda faqat kirish ko'rinadi", () => {
  const o = evaluate({ status: "finished", results: [R(0, 1), R(1, 9)] }, [T(1), T(2, { secret: true })]);
  assert.equal(o.status, "wrong_answer");
  assert.equal(o.detail.secret, true);
  assert.deepEqual(o.detail.args, [1]);
  assert.ok(!JSON.stringify(o).includes('"expected"'));
});

test("evaluate: test uchun ikkita natija kelsa rad etiladi (soxtalashtirish)", () => {
  const o = evaluate({ status: "finished", results: [R(0, 1), R(0, 1), R(1, 2)] }, [T(1), T(2)]);
  assert.equal(o.status, "runtime_error");
  assert.equal(evaluate({ status: "finished", results: [R(0, 1)] }, [T(1), T(2)]).status, "runtime_error");
});

test("evaluate: output_limit runtime_error bo'ladi, crashed navbatga qaytadi", () => {
  assert.equal(evaluate({ status: "output_limit", results: [] }, [T(1)]).status, "runtime_error");
  assert.equal(evaluate({ status: "crashed", results: [] }, [T(1)]), null);
  assert.equal(evaluate({ status: "time_limit", results: [] }, [T(1)]).status, "time_limit");
});

test("unvonlar chegaralari", () => {
  assert.deepEqual([0, 99, 100, 299, 300, 699, 700, 1499, 1500].map(titleFor),
    ["Boshlovchi", "Boshlovchi", "Izlanuvchi", "Izlanuvchi", "Yechuvchi", "Yechuvchi", "Usta", "Usta", "Grossmeyster"]);
});

test("guruh kodi: 6 belgi, 0 O 1 I L yo'q", () => {
  for (let i = 0; i < 200; i++) assert.match(newCode(), /^[A-HJKMNP-Z2-9]{6}$/);
});

test("o'xshash kod izi izoh va bo'shliqqa bog'liq emas", () => {
  assert.equal(codeHash("def f(a):\n    return a  # izoh", "python"), codeHash("def f(a): return a", "python"));
  assert.notEqual(codeHash("return a+b", "javascript"), codeHash("return a-b", "javascript"));
});

test("judge orqali: barcha namunaviy yechimlar (JavaScript) hamma testdan o'tadi", async () => {
  for (const p of loadContent().problems) {
    const judged = await runJob({ language: "javascript", code: p.solution.javascript, fn: p.fn.javascript, args: p.tests.map((t) => t.args), timeLimitMs: p.timeLimitMs });
    const out = evaluate(judged, p.tests);
    assert.equal(out?.status, "accepted", p.slug + " " + JSON.stringify(out));
  }
});

test("judge orqali: Python yechim o'tadi, noto'g'risi wrong_answer", async () => {
  const p = loadContent().bySlug.get("ikki-son-yigindisi");
  const ok = evaluate(await runJob({ language: "python", code: p.solution.python, fn: p.fn.python, args: p.tests.map((t) => t.args), timeLimitMs: 2000 }), p.tests);
  assert.equal(ok.status, "accepted");
  const bad = evaluate(await runJob({ language: "python", code: "def ikki_son_yigindisi(a, b):\n    return a - b\n", fn: p.fn.python, args: p.tests.map((t) => t.args), timeLimitMs: 2000 }), p.tests);
  assert.equal(bad.status, "wrong_answer");
});
