// Telegram orqali kirish: soxta Telegram serveri bilan. Haqiqiy PostgreSQL kerak.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("Telegram bot orqali kirish, ulash, bir martalik token, /chiqish", { skip }, async () => {
  // soxta Telegram API: yuborilgan xabarlarni yozib boradi
  const sent = [];
  const fake = http.createServer((req, res) => {
    let body = ""; req.on("data", (c) => (body += c)); req.on("end", () => {
      if (req.url.endsWith("/sendMessage")) sent.push(JSON.parse(body));
      res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify({ ok: true, result: {} }));
    });
  });
  await new Promise((r) => fake.listen(0, r));
  process.env.TELEGRAM_API_BASE = `http://localhost:${fake.address().port}`;
  process.env.TELEGRAM_BOT_TOKEN = "123:TEST";
  process.env.TELEGRAM_BOT_USERNAME = "deepcode_test_bot";

  const { createApp } = await import("../src/app.js");
  const { handleUpdate } = await import("../src/services/telegram.js");
  const { query, db } = await import("../src/db/pool.js");
  const server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://localhost:${server.address().port}`;
  const tgId = String(7_000_000 + Math.floor(Math.random() * 900_000));
  const tgId2 = String(Number(tgId) + 1);

  const api = async (path, body, cookie = "") => {
    const res = await fetch(base + "/api" + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", cookie, "user-agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537.36" }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.get("set-cookie");
    return { status: res.status, body: await res.json(), cookie: sc ? sc.split(";")[0] : "" };
  };
  const press = (id, token, name = "Ali") => handleUpdate({ update_id: 1, message: { text: `/start ${token}`, chat: { id, type: "private" }, from: { id: Number(id), first_name: name, last_name: "Valiyev" } } });
  const cleanup = [];

  try {
    assert.deepEqual((await api("/auth/telegram/config")).body, { enabled: true, bot: "deepcode_test_bot" });

    // 1) kirish: start → bot → poll
    const s = (await api("/auth/telegram/start", {})).body;
    assert.match(s.url, /^https:\/\/t\.me\/deepcode_test_bot\?start=[A-Za-z0-9_-]{43}$/);
    assert.equal((await api("/auth/telegram/poll", { token: s.token, pollSecret: s.pollSecret })).body.status, "pending");
    // tokenni bilgan, lekin poll sirini bilmagan odam kira olmaydi
    assert.equal((await api("/auth/telegram/poll", { token: s.token, pollSecret: "x".repeat(43) })).status, 404);
    await press(tgId, s.token);
    assert.match(sent.at(-1).text, /Tayyor/);
    assert.match(sent.at(-1).text, /Chrome, Windows/, "bot qaysi brauzerdan kirilayotganini aytadi");
    assert.equal((await api("/auth/telegram/poll", { token: s.token, pollSecret: "x".repeat(43) })).status, 404, "noto'g'ri sir bilan hamon kirib bo'lmaydi");
    const ok = await api("/auth/telegram/poll", { token: s.token, pollSecret: s.pollSecret });
    assert.equal(ok.body.status, "ok");
    assert.equal(ok.body.created, true);
    assert.equal(ok.body.user.name, "Ali Valiyev");
    assert.ok(ok.cookie.startsWith("token="));
    const me = (await api("/auth/me", null, ok.cookie)).body.user;
    assert.equal(me.hasTelegram, true);
    cleanup.push(me.id);
    const row = (await query("select telegram_id, password_hash, phone is null as nophone from (select telegram_id, password_hash, null::text as phone from users where id = $1) x", [me.id])).rows[0];
    assert.equal(row.telegram_id, tgId);
    assert.equal(row.password_hash, null, "parolsiz akkaunt");

    // 2) token bir martalik
    const again = (await api("/auth/telegram/poll", { token: s.token, pollSecret: s.pollSecret })).body;
    assert.notEqual(again.status, "ok");

    // 3) shu Telegram ikkinchi marta kirsa, o'sha akkauntga tushadi (yangisi ochilmaydi)
    const s2 = (await api("/auth/telegram/start", {})).body;
    await press(tgId, s2.token);
    const second = await api("/auth/telegram/poll", { token: s2.token, pollSecret: s2.pollSecret });
    assert.equal(second.body.created, false);
    assert.equal(second.body.user.id, me.id);

    // 4) eskirgan token ishlamaydi
    const s3 = (await api("/auth/telegram/start", {})).body;
    await query("update telegram_logins set created_at = now() - interval '6 minutes' where token_hash = encode(sha256($1::bytea), 'hex')", [s3.token]);
    const before = sent.length;
    await press(tgId2, s3.token);
    assert.match(sent.at(-1).text, /eskirgan/);
    assert.equal(sent.length, before + 1);
    assert.equal((await api("/auth/telegram/poll", { token: s3.token, pollSecret: s3.pollSecret })).body.status, "expired");
    // yaroqsiz token
    await press(tgId2, "A".repeat(43));
    assert.match(sent.at(-1).text, /eskirgan|ishlatilgan/);

    // 5) ulash: parol bilan ro'yxatdan o'tgan foydalanuvchi Telegram'ni ulaydi
    const reg = await api("/auth/register", { name: "Parolli " + tgId, password: "parol12345" });
    cleanup.push(reg.body.user.id);
    assert.equal((await api("/auth/telegram/start", { link: true })).status, 401, "ulash uchun kirish kerak");
    const ls = (await api("/auth/telegram/start", { link: true }, reg.cookie)).body;
    await press(tgId2, ls.token, "Vali");
    assert.match(sent.at(-1).text, /ulandi/);
    const linked = await api("/auth/telegram/poll", { token: ls.token, pollSecret: ls.pollSecret }, reg.cookie);
    assert.equal(linked.body.status, "ok");
    assert.equal(linked.body.linked, true);
    assert.equal((await api("/auth/me", null, reg.cookie)).body.user.hasTelegram, true);

    // boshqa akkauntga ulangan Telegram'ni ulab bo'lmaydi
    const reg2 = await api("/auth/register", { name: "Ikkinchi " + tgId, password: "parol12345" });
    cleanup.push(reg2.body.user.id);
    const ls2 = (await api("/auth/telegram/start", { link: true }, reg2.cookie)).body;
    await press(tgId2, ls2.token);
    assert.match(sent.at(-1).text, /boshqa akkauntga/);
    const failed = (await api("/auth/telegram/poll", { token: ls2.token, pollSecret: ls2.pollSecret }, reg2.cookie)).body;
    assert.equal(failed.status, "failed");
    // boshqa brauzer (boshqa foydalanuvchi) ulash natijasini ololmaydi
    const ls3 = (await api("/auth/telegram/start", { link: true }, reg2.cookie)).body;
    await press(String(Number(tgId) + 5), ls3.token);
    const stolen = await api("/auth/telegram/poll", { token: ls3.token, pollSecret: ls3.pollSecret }, ok.cookie);
    assert.equal(stolen.status, 403);

    // 6) /chiqish: eski kirishlar bekor bo'ladi
    assert.equal((await api("/auth/me", null, ok.cookie)).body.user.id, me.id);
    await handleUpdate({ update_id: 9, message: { text: "/chiqish", chat: { id: Number(tgId), type: "private" }, from: { id: Number(tgId), first_name: "Ali" } } });
    assert.match(sent.at(-1).text, /chiqarildingiz/);
    assert.equal((await api("/auth/me", null, ok.cookie)).body.user, null, "eski cookie bekor");

    // 7) parolsiz akkauntdan Telegram'ni ajratib bo'lmaydi
    const s4 = (await api("/auth/telegram/start", {})).body;
    await press(tgId, s4.token);
    const re = await api("/auth/telegram/poll", { token: s4.token, pollSecret: s4.pollSecret });
    assert.equal((await api("/auth/telegram/unlink", {}, re.cookie)).status, 400);
  } finally {
    await query("delete from users where id = any($1)", [cleanup]);
    await query("delete from users where telegram_id = any($1)", [[tgId, tgId2, String(Number(tgId) + 5)]]);
    server.close(); fake.close();
    delete process.env.TELEGRAM_BOT_TOKEN;
    await db().end();
  }
});
