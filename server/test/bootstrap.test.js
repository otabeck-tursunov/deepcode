import test from "node:test";
import assert from "node:assert/strict";

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("ADMIN_LOGINS: faqat mavjud akkauntlar admin bo'ladi, yangi akkaunt yaratilmaydi", { skip }, async () => {
  const { query, db } = await import("../src/db/pool.js");
  const { promoteAdmins } = await import("../src/services/bootstrap.js");
  const tag = "bs" + Math.floor(Math.random() * 1e8);
  const u = (await query("insert into users (name, username) values ($1,$2) returning id", [tag, tag + ".a"])).rows[0];
  const other = (await query("insert into users (name, username) values ($1,$2) returning id", [tag, tag + ".b"])).rows[0];
  try {
    assert.deepEqual(await promoteAdmins(""), [], "bo'sh ro'yxat hech narsa qilmaydi");
    const done = await promoteAdmins(`  ${tag.toUpperCase()}.a , ${tag}.yoq `);
    assert.deepEqual(done, [tag + ".a"], "katta-kichik harf farqsiz, mavjud bo'lmagan e'tiborsiz");
    assert.equal((await query("select role from users where id = $1", [u.id])).rows[0].role, "admin");
    assert.equal((await query("select role from users where id = $1", [other.id])).rows[0].role, "learner", "boshqalar o'zgarmaydi");
    assert.equal((await query("select count(*)::int n from users where username = $1", [tag + ".yoq"])).rows[0].n, 0, "yangi akkaunt yaratilmaydi");
    assert.deepEqual(await promoteAdmins(tag + ".a"), [], "allaqachon admin bo'lsa, qayta tayinlanmaydi");
  } finally {
    await query("delete from users where id = any($1)", [[u.id, other.id]]);
    await db().end();
  }
});
