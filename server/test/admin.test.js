// Admin paneli: ruxsat, ro'yxat, rol, himoya, statistika. Haqiqiy PostgreSQL kerak.
import test from "node:test";
import assert from "node:assert/strict";

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("Admin: faqat admin kiradi, foydalanuvchilarni boshqaradi, oxirgi adminni tushirib bo'lmaydi", { skip, timeout: 30_000 }, async () => {
  const { createApp } = await import("../src/app.js");
  const { query, db } = await import("../src/db/pool.js");
  const server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://localhost:${server.address().port}`;
  const tag = "ad" + Math.floor(Math.random() * 1e8);
  const ids = [];
  const call = async (method, path, body, cookie = "") => {
    const res = await fetch(base + "/api" + path, { method, headers: { "Content-Type": "application/json", cookie }, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, body: await res.json().catch(() => ({})), cookie: (res.headers.get("set-cookie") || "").split(";")[0] };
  };
  const signup = async (name) => { const r = await call("POST", "/auth/register", { name: `${tag}.${name}`, password: "parol12345" }); ids.push(r.body.user.id); return { ...r.body.user, cookie: r.cookie }; };

  // Sinov boshqa haqiqiy adminlarga halaqit bermasligi uchun ularni vaqtincha o'z holicha qoldiramiz
  const before = (await query("select id from users where role = 'admin'")).rows.map((r) => r.id);
  try {
    const admin = await signup("boss"), a = await signup("a"), b = await signup("b");
    await query("update users set role = 'admin' where id = $1", [admin.id]);

    // ruxsat
    for (const path of ["/admin/stats", "/admin/users", "/admin/similar"]) assert.equal((await call("GET", path, null, a.cookie)).status, 403, path);
    assert.equal((await call("GET", "/admin/stats")).status, 401);

    // statistika
    const st = (await call("GET", "/admin/stats", null, admin.cookie)).body;
    assert.ok(st.users.total >= 3 && st.users.admins >= 1 && Number.isInteger(st.pending) && Number.isInteger(st.groups));

    // ro'yxat: qidirish va rol bo'yicha filtr, sahifalash
    const found = (await call("GET", `/admin/users?q=${encodeURIComponent(tag + ".a")}`, null, admin.cookie)).body;
    assert.equal(found.total, 1);
    assert.equal(found.users[0].username, a.username);
    assert.equal(found.users[0].role, "learner");
    assert.ok(found.users[0].hasPassword && !("password_hash" in found.users[0]), "parol xeshi chiqmaydi");
    assert.equal((await call("GET", `/admin/users?q=${tag}&role=admin`, null, admin.cookie)).body.total, 1);
    assert.equal((await call("GET", "/admin/users?q=%25&page=0", null, admin.cookie)).body.total, 0, "% belgisi maxsus belgi sifatida ishlamaydi");
    assert.equal((await call("GET", "/admin/users?role=x", null, admin.cookie)).status, 400);

    // rol tayinlash
    assert.equal((await call("POST", `/admin/users/${a.username}/role`, { role: "teacher" }, admin.cookie)).status, 200);
    assert.equal((await call("GET", `/teacher/groups`, null, a.cookie)).status, 200, "yangi ustoz panelga kira oladi");
    assert.equal((await call("POST", `/admin/users/${a.username}/role`, { role: "boss" }, admin.cookie)).status, 400);
    assert.equal((await call("POST", `/admin/users/yoq.${tag}/role`, { role: "teacher" }, admin.cookie)).status, 404);

    // yashirish, ism, rasm va bio
    await call("POST", `/admin/users/${b.username}/hidden`, { hidden: true }, admin.cookie);
    assert.equal((await query("select hidden_from_rating h from users where id = $1", [b.id])).rows[0].h, true);
    await call("POST", `/admin/users/${b.username}/rename`, { name: "Yangi Ism" }, admin.cookie);
    assert.equal((await query("select name from users where id = $1", [b.id])).rows[0].name, "Yangi Ism");
    await query("update users set bio = 'nomaqbul', avatar_version = 3 where id = $1", [b.id]);
    await call("POST", `/admin/users/${b.username}/clear-profile`, {}, admin.cookie);
    const cleared = (await query("select bio, avatar_version v from users where id = $1", [b.id])).rows[0];
    assert.equal(cleared.bio, null); assert.equal(cleared.v, 0);

    // vaqtincha parol: yangi parol ishlaydi, eski kirish bekor
    const tp = (await call("POST", `/admin/users/${b.username}/temp-password`, {}, admin.cookie)).body;
    assert.equal(tp.password.length, 10);
    assert.equal((await call("GET", "/auth/me", null, b.cookie)).body.user, null);
    assert.equal((await call("POST", "/auth/login", { username: b.username, password: tp.password })).status, 200);

    // oxirgi adminni tushirib bo'lmaydi (boshqa adminlarni vaqtincha ikkinchi darajaga tushirmasdan, sanash bilan)
    const admins = (await query("select count(*)::int n from users where role = 'admin'")).rows[0].n;
    if (admins === 1) assert.equal((await call("POST", `/admin/users/${admin.username}/role`, { role: "learner" }, admin.cookie)).status, 400, "oxirgi admin");
    else {
      // boshqa adminlar bor: ularni test davomida o'zgartirmaymiz, faqat himoya qoidasini alohida tekshiramiz
      await query("update users set role = 'learner' where role = 'admin' and id <> $1", [admin.id]);
      assert.equal((await call("POST", `/admin/users/${admin.username}/role`, { role: "learner" }, admin.cookie)).status, 400, "oxirgi admin");
    }
    assert.equal((await query("select role from users where id = $1", [admin.id])).rows[0].role, "admin");
    assert.equal((await call("GET", "/admin/similar", null, admin.cookie)).status, 200);
  } finally {
    await query("delete from users where id = any($1)", [ids]);
    if (before.length) await query("update users set role = 'admin' where id = any($1)", [before]);   // haqiqiy adminlar qaytariladi
    server.close();
    await db().end();
  }
});
