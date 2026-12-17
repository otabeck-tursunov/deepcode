// Telegram bot orqali kirish: saytda tugma → botda "Start" → saytga qaytish, kirish avtomatik.
// Telefon raqami so'ralmaydi. Bazaga faqat telegram_id va ism yoziladi.
import crypto from "node:crypto";
import { query } from "../db/pool.js";

export const LOGIN_TTL_MS = 5 * 60_000;
const cfg = () => ({
  token: process.env.TELEGRAM_BOT_TOKEN,
  bot: process.env.TELEGRAM_BOT_USERNAME?.replace(/^@/, ""),
  api: process.env.TELEGRAM_API_BASE || "https://api.telegram.org",
});
export const telegramEnabled = () => !!(cfg().token && cfg().bot);
export const botUsername = () => cfg().bot;

export const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };

export async function tg(method, body) {
  const { token, api } = cfg();
  const res = await fetch(`${api}/bot${token}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}), signal: AbortSignal.timeout(40_000) });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) throw new Error(`telegram ${method}: ${data.description || res.status}`);
  return data.result;
}
const say = (chatId, text) => tg("sendMessage", { chat_id: chatId, text }).catch((e) => console.error("telegram yuborilmadi:", e.message));

// ---- sayt tomoni ----
export async function startLogin({ ip, userAgent, linkUserId = null }) {
  const token = crypto.randomBytes(32).toString("base64url");   // 43 belgi: Telegram start parametriga sig'adi
  const pollSecret = crypto.randomBytes(32).toString("base64url"); // faqat shu brauzerda: tokenni bilgan boshqa odam kirib ketmasin
  await query("insert into telegram_logins (token_hash, poll_hash, link_user_id, ip, user_agent) values ($1,$2,$3,$4,$5)", [sha(token), sha(pollSecret), linkUserId, ip, String(userAgent || "").slice(0, 200)]);
  return { token, pollSecret, url: `https://t.me/${cfg().bot}?start=${token}`, expiresIn: LOGIN_TTL_MS / 1000 };
}

// Holat: pending | expired | invalid | failed | authorized (bir marta olinadi)
export async function pollLogin(token, pollSecret) {
  const { rows } = await query("select * from telegram_logins where token_hash = $1", [sha(token)]);
  const row = rows[0];
  if (!row || !safeEq(row.poll_hash, sha(pollSecret))) return { status: "invalid" };
  if (row.status === "used") return { status: row.error ? "failed" : "expired", error: row.error };
  if (row.status === "pending") return Date.now() - new Date(row.created_at).getTime() > LOGIN_TTL_MS ? { status: "expired" } : { status: "pending" };
  // authorized: atomik ravishda bir martalik qilib olinadi
  const taken = await query("update telegram_logins set status = 'used' where id = $1 and status = 'authorized' returning *", [row.id]);
  if (!taken.rowCount) return { status: "expired" };
  return { status: "authorized", row: taken.rows[0] };
}

// ---- bot tomoni ----
const shortUa = (ua = "") => {
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "brauzer";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser}, ${os}` : browser;
};

export async function handleUpdate(update, now = Date.now()) {
  const m = update.message;
  if (!m?.text || !m.from || m.chat?.type !== "private") return;
  const chat = m.chat.id;
  const from = m.from;
  const text = m.text.trim();
  const tgId = String(from.id);
  const name = [from.first_name, from.last_name].filter(Boolean).join(" ").slice(0, 40) || "Foydalanuvchi";

  if (/^\/chiqish\b/.test(text)) {   // hamma qurilmadan chiqarish
    const r = await query("update users set token_version = token_version + 1 where telegram_id = $1 returning id", [tgId]);
    return say(chat, r.rowCount ? "Barcha qurilmalardan chiqarildingiz. Qayta kirish uchun saytdagi «Telegram orqali kirish» tugmasini bosing." : "Bu Telegram hech qaysi akkauntga ulanmagan.");
  }

  const payload = /^\/start(?:@\w+)?\s+([A-Za-z0-9_-]{20,64})$/.exec(text)?.[1];
  if (!payload) return say(chat, "Salom! Saytga kirish uchun saytdagi «Telegram orqali kirish» tugmasini bosing, so'ng bu yerga qaytib Start tugmasini bosing.\n\nHamma qurilmadan chiqish: /chiqish");

  const { rows } = await query("select * from telegram_logins where token_hash = $1", [sha(payload)]);
  const row = rows[0];
  if (!row || row.status !== "pending" || now - new Date(row.created_at).getTime() > LOGIN_TTL_MS)
    return say(chat, "Bu havola eskirgan yoki allaqachon ishlatilgan. Saytda «Telegram orqali kirish» ni qaytadan bosing.");

  // Ulash rejimi: kirgan foydalanuvchi o'z akkauntiga Telegram'ni bog'laydi
  if (row.link_user_id) {
    const other = await query("select id from users where telegram_id = $1 and id <> $2", [tgId, row.link_user_id]);
    if (other.rowCount) {
      await query("update telegram_logins set status = 'used', error = $2 where id = $1", [row.id, "Bu Telegram boshqa akkauntga ulangan"]);
      return say(chat, "Bu Telegram boshqa akkauntga ulangan. Avval o'sha akkauntdan ajrating yoki o'sha akkaunt bilan kiring.");
    }
    await query("update users set telegram_id = $1 where id = $2", [tgId, row.link_user_id]);
    await query("update telegram_logins set status = 'authorized', telegram_id = $2, telegram_name = $3, authorized_at = now() where id = $1", [row.id, tgId, name]);
    return say(chat, "✅ Telegram akkauntingizga ulandi. Saytga qaytishingiz mumkin.");
  }

  await query("update telegram_logins set status = 'authorized', telegram_id = $2, telegram_name = $3, authorized_at = now() where id = $1", [row.id, tgId, name]);
  return say(chat, `✅ Tayyor! Saytga qayting: kirish avtomatik bajariladi.\n\nBrauzer: ${shortUa(row.user_agent)}. Agar bu siz bo'lmasangiz, /chiqish yuboring.`);
}

// Long polling: tashqi manzil (webhook) kerak emas, mahalliy va Render'da bir xil ishlaydi. Bitta nusxa ishlashi shart.
let running = false;
export async function startTelegramBot() {
  if (!telegramEnabled() || running) return;
  running = true;
  try { await tg("deleteWebhook"); } catch (e) { console.error("telegram:", e.message); }
  let offset = 0;
  console.log(`Telegram bot: @${cfg().bot}`);
  (async () => {
    for (;;) {
      try {
        const updates = await tg("getUpdates", { offset, timeout: 25, allowed_updates: ["message"] });
        for (const u of updates) { offset = u.update_id + 1; await handleUpdate(u).catch((e) => console.error("telegram yangilanish:", e.message)); }
      } catch (e) { console.error("telegram:", e.message); await new Promise((r) => setTimeout(r, 5000)); }
    }
  })();
  // eski yozuvlarni tozalash
  setInterval(() => query("delete from telegram_logins where created_at < now() - interval '1 day'").catch(() => {}), 3600_000).unref();
}
