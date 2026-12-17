// Haqiqiy PostgreSQL kerak: DATABASE_URL bo'lmasa o'tkazib yuboriladi.
import test from "node:test";
import assert from "node:assert/strict";

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("bir masala ikki marta qabul qilinsa ball bir marta tushadi", { skip }, async () => {
  const { query, db } = await import("../src/db/pool.js");
  const { awardForAccepted } = await import("../src/services/points.js");
  const u = (await query("insert into users (name, username) values ('T','test.ball.' || floor(random()*1e9)) returning id")).rows[0];
  const mk = async (lang) => (await query("insert into submissions (user_id, problem_slug, language, code, browser_status, status) values ($1,'ikki-son-yigindisi',$2,'x','accepted','accepted') returning *", [u.id, lang])).rows[0];
  const problem = { difficulty: "easy" };
  const a = await mk("python"), b = await mk("python"), c = await mk("javascript");
  assert.equal((await awardForAccepted(a, problem)).awarded, 10);
  assert.equal((await awardForAccepted(b, problem)).awarded, 0);
  assert.equal((await awardForAccepted(c, problem)).awarded, 5);
  assert.equal((await awardForAccepted(c, problem)).awarded, 0);
  await query("delete from users where id = $1", [u.id]);
  await db().end();
});
