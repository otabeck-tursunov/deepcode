import test from "node:test";
import assert from "node:assert/strict";
import { review, AGAIN_MINUTES } from "../src/services/fsrs.js";
import { seededShuffle, tashkentDay, nextDayStart, dayStart } from "../src/services/dates.js";
import { currentStepIndex, stepStatuses } from "../src/services/progress.js";
import { loadContent, publicQuestion, cardView } from "../src/services/content.js";
import { dailyQuestions } from "../src/routes/quiz.js";

const NOW = new Date("2026-12-16T08:00:00Z");

test("FSRS: 'Bilmadim' shu kuni qaytadi, 'Bildim' keyingi kunlarga suriladi", () => {
  const again = review(null, 1, NOW);
  assert.equal(again.due.getTime() - NOW.getTime(), AGAIN_MINUTES * 60_000);
  assert.ok(again.due < nextDayStart(tashkentDay(NOW)), "shu kun ichida");
  const good = review(null, 3, NOW);
  assert.ok(good.due >= nextDayStart(tashkentDay(NOW)), "keyingi kunlarda");
  const hard = review(null, 2, NOW);
  assert.ok(hard.due > NOW);
});

test("FSRS: saqlangan holatdan (JSON) davom etadi, 'Bildim' oralig'i o'sadi", () => {
  const first = JSON.parse(JSON.stringify(review(null, 3, NOW)));
  const second = review(first, 3, new Date(first.due));
  assert.ok(second.due.getTime() - new Date(first.due).getTime() > new Date(first.due).getTime() - NOW.getTime() - 1000);
  assert.equal(second.reps, 2);
});

test("Kunlik quiz: hamma uchun bir xil, sanaga bog'liq, to'g'ri javobsiz", () => {
  const a = dailyQuestions("2026-12-16").map((q) => q.id);
  assert.deepEqual(a, dailyQuestions("2026-12-16").map((q) => q.id));
  assert.equal(a.length, 5);
  assert.equal(new Set(a).size, 5);
  assert.notDeepEqual(a, dailyQuestions("2026-12-17").map((q) => q.id));
  for (const q of dailyQuestions("2026-12-16")) {
    const pub = publicQuestion(q);
    assert.ok(!("correct" in pub) && !("explanation" in pub));
  }
});

test("seededShuffle asl ro'yxatni o'zgartirmaydi", () => {
  const src = [1, 2, 3, 4, 5, 6];
  seededShuffle(src, "x");
  assert.deepEqual(src, [1, 2, 3, 4, 5, 6]);
});

test("Toshkent kuni chegarasi (UTC+5)", () => {
  assert.equal(dayStart("2026-12-16").toISOString(), "2026-12-15T19:00:00.000Z");
  assert.equal(nextDayStart("2026-12-16").toISOString(), "2026-12-16T19:00:00.000Z");
});

test("O'quv yo'li: qadam tugashi uchun dars, kartochka, masala va test kerak", () => {
  const { steps, cards, problems } = loadContent();
  const learn = (st) => cards.filter((c) => c.step === st && c.language === "python" && c.type !== "compare");
  const need = (st) => problems.filter((p) => p.step === st && p.difficulty !== "hard");
  const full = (st) => ({ lessons: [{ step: st, language: "python", lesson_done_at: new Date(), test_passed_at: new Date(), test_score: 100 }], seen: new Set(learn(st).map((c) => c.id)), solved: new Set(need(st).map((p) => p.slug)) });

  const none = stepStatuses({ language: "python", lessons: [], seen: new Set(), solved: new Set() });
  assert.ok(none.every((s) => !s.completed));
  assert.equal(currentStepIndex(none, "asoslar"), 0);
  assert.equal(currentStepIndex(none, "sikl"), steps.findIndex((s) => s.id === "sikl"));

  const f = full("asoslar");
  const withFirst = stepStatuses({ language: "python", ...f });
  assert.ok(withFirst[0].completed);
  assert.equal(currentStepIndex(withFirst, "asoslar"), 1);
  // test o'tmagan bo'lsa tugamaydi
  const noTest = stepStatuses({ language: "python", ...f, lessons: [{ ...f.lessons[0], test_passed_at: null }] });
  assert.ok(!noTest[0].completed);
});

test("Kontent: kartochka ko'rinishi va quizdagi xato kartochkasi", () => {
  const c = cardView("py-asoslar-003");
  assert.equal(c.type, "output");
  const q = loadContent().questions[0];
  const qc = cardView(`quiz:${q.id}`);
  assert.equal(qc.type, "quiz");
  assert.equal(qc.back, q.options[q.correct]);
  assert.equal(cardView("yo'q-id"), null);
});

test("Kalendar: 365 kun, oylar alohida blok, bugundan keyingi kun yo'q", async () => {
  const { layout, iso, utc, add } = await import("../../client/src/lib/calendar.js");
  const today = "2026-12-16";
  const { blocks, first } = layout(today);
  const all = blocks.flatMap((b) => b.days);
  assert.equal(all.length, 365, "bir yil, bugun ham");
  assert.equal(all[0], first);
  assert.equal(all.at(-1), today, "oxirgi kun — bugun");
  assert.ok(all.every((d) => d <= today), "kelajak kunlar yo'q");
  assert.equal(new Set(all).size, 365);
  assert.equal(blocks.length, 13, "13 ta oy bloki (birinchisi qisman)");
  for (const b of blocks) assert.ok(b.days.every((d) => { const x = utc(d); return x.getUTCMonth() === b.month && x.getUTCFullYear() === b.year; }), "blokda faqat o'z oyining kunlari");
  for (let i = 1; i < blocks.length; i++) assert.ok(blocks[i].x >= blocks[i - 1].x + blocks[i - 1].cols * 15 + 12, "oylar orasida oraliq bor");
  assert.equal(iso(add(utc(first), 364)), today);
});

test("QR kod: haqiqiy qidiruv belgilari va barqaror natija", async () => {
  const { default: qrcode } = await import("qrcode-generator");
  const make = (v) => { const q = qrcode(0, "M"); q.addData(v); q.make(); return q; };
  const q = make("https://deepcode.example/g/K7M2QX");
  const n = q.getModuleCount();
  assert.ok(n >= 21 && (n - 21) % 4 === 0, "modul soni QR standartiga mos");
  // uch burchakdagi 7x7 qidiruv belgisi: tashqi halqa qora, ichki halqa oq, markaz 3x3 qora
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const ring = Math.max(Math.abs(i - 3), Math.abs(j - 3));  // markazdan masofa: 3 — tashqi, 2 — oq, 0..1 — qora
      assert.equal(q.isDark(r0 + i, c0 + j), ring !== 2, `qidiruv belgisi (${r0},${c0}) ${i},${j}`);
    }
  }
  const same = make("https://deepcode.example/g/K7M2QX");
  assert.equal(JSON.stringify([...Array(n * n)].map((_, k) => q.isDark(Math.floor(k / n), k % n))), JSON.stringify([...Array(n * n)].map((_, k) => same.isDark(Math.floor(k / n), k % n))));
});
