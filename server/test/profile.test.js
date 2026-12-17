import test from "node:test";
import assert from "node:assert/strict";
import { parseAvatar } from "../src/services/avatar.js";

// 1x1 piksellik haqiqiy PNG va WebP, JPEG sarlavhasi
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0x1a, 0, 0, 0]), Buffer.from("WEBPVP8 "), Buffer.alloc(20)]).toString("base64");
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(30)]).toString("base64");

test("Rasm tekshiruvi: faqat haqiqiy JPEG/PNG/WebP", () => {
  assert.equal(parseAvatar(`data:image/png;base64,${PNG}`).mime, "image/png");
  assert.equal(parseAvatar(`data:image/webp;base64,${WEBP}`).mime, "image/webp");
  assert.equal(parseAvatar(`data:image/jpeg;base64,${JPEG}`).mime, "image/jpeg");
  // SVG (skript tashishi mumkin) va boshqa turlar rad etiladi
  assert.ok(parseAvatar(`data:image/svg+xml;base64,${Buffer.from("<svg onload=alert(1)>").toString("base64")}`).error);
  // kengaytma "png" deydi, lekin ichida matn bor
  assert.ok(parseAvatar(`data:image/png;base64,${Buffer.from("<script>alert(1)</script>............").toString("base64")}`).error);
  // turi va ichki format mos emas
  assert.ok(parseAvatar(`data:image/jpeg;base64,${PNG}`).error);
  assert.ok(parseAvatar("rasm.png").error);
  // juda katta
  const big = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(130_000)]).toString("base64");
  assert.match(parseAvatar(`data:image/jpeg;base64,${big}`).error, /katta/);
});

const skip = !process.env.DATABASE_URL && "DATABASE_URL yo'q";

test("Profil API: bio, rasm, o'chirish, boshqalarga ko'rinishi", { skip }, async () => {
  const { createApp } = await import("../src/app.js");
  const { query, db } = await import("../src/db/pool.js");
  const server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://localhost:${server.address().port}`;
  const name = "pr" + Math.floor(Math.random() * 1e8);
  const call = async (method, path, body, cookie) => {
    const res = await fetch(base + "/api" + path, { method, headers: { "Content-Type": "application/json", cookie: cookie || "" }, body: body ? JSON.stringify(body) : undefined });
    const ct = res.headers.get("content-type") || "";
    return { status: res.status, headers: res.headers, body: ct.includes("json") ? await res.json() : Buffer.from(await res.arrayBuffer()), cookie: (res.headers.get("set-cookie") || "").split(";")[0] };
  };
  const ids = [];
  try {
    const a = await call("POST", "/auth/register", { name, password: "parol12345" });
    const b = await call("POST", "/auth/register", { name: name + "b", password: "parol12345" });
    ids.push(a.body.user.id, b.body.user.id);

    assert.equal((await call("POST", "/auth/profile", { bio: "x".repeat(161) }, a.cookie)).status, 400, "bio 160 belgigacha");
    assert.equal((await call("POST", "/auth/profile", { avatar: "data:image/png;base64,AAAA" }, a.cookie)).status, 400);
    const saved = await call("POST", "/auth/profile", { bio: "  Python o'rganyapman  ", avatar: `data:image/png;base64,${PNG}` }, a.cookie);
    assert.equal(saved.status, 200);
    assert.equal(saved.body.user.bio, "Python o'rganyapman");
    assert.equal(saved.body.user.avatarV, 1);

    // boshqa kirgan foydalanuvchi ko'radi; kirmagan ko'rmaydi
    const img = await call("GET", `/users/${a.body.user.username}/avatar`, null, b.cookie);
    assert.equal(img.status, 200);
    assert.equal(img.headers.get("content-type"), "image/png");
    assert.equal(img.headers.get("x-content-type-options"), "nosniff");
    assert.equal((await call("GET", `/users/${a.body.user.username}/avatar`)).status, 401);
    const prof = (await call("GET", `/users/${a.body.user.username}`, null, b.cookie)).body;
    assert.equal(prof.bio, "Python o'rganyapman");
    assert.equal(prof.avatarV, 1);

    // faqat bio o'zgarsa, rasm saqlanadi
    await call("POST", "/auth/profile", { bio: "Yangi" }, a.cookie);
    assert.equal((await call("GET", `/users/${a.body.user.username}/avatar`, null, b.cookie)).status, 200);
    // o'chirish
    const removed = await call("POST", "/auth/profile", { avatar: null, bio: null }, a.cookie);
    assert.equal(removed.body.user.avatarV, 0);
    assert.equal(removed.body.user.bio, "");
    assert.equal((await call("GET", `/users/${a.body.user.username}/avatar`, null, b.cookie)).status, 404);
  } finally {
    await query("delete from users where id = any($1)", [ids]);
    server.close();
    await db().end();
  }
});
