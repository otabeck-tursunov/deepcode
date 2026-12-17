import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { optionalAuth, requireAuth, setSession, publicUser } from "../services/auth.js";
import { rateLimit } from "../services/rateLimit.js";
import { toLogin } from "../services/translit.js";
import { botUsername, pollLogin, startLogin, telegramEnabled } from "../services/telegram.js";

export const telegramRouter = Router();

async function freeLogin(base) {
  for (let i = 1; i < 1000; i++) {
    const candidate = i === 1 ? base : base + i;
    if (!(await query("select 1 from users where username = $1", [candidate])).rowCount) return candidate;
  }
  return base + Date.now();
}
async function withGroups(u) {
  const { rows } = await query("select g.id, g.name from groups g join group_members m on m.group_id = g.id where m.user_id = $1 and g.archived_at is null order by m.joined_at", [u.id]);
  return { ...publicUser(u), groups: rows };
}

const needEnabled = (_req, res, next) => (telegramEnabled() ? next() : res.status(503).json({ error: "Telegram orqali kirish sozlanmagan" }));
const startLimit = rateLimit({ windowMs: 10 * 60_000, max: 20 });
const pollLimit = rateLimit({ windowMs: 5 * 60_000, max: 300 });

telegramRouter.get("/config", (_req, res) => res.json({ enabled: telegramEnabled(), bot: telegramEnabled() ? botUsername() : null }));

// link: true — kirgan foydalanuvchi Telegram'ni o'z akkauntiga ulaydi
telegramRouter.post("/start", needEnabled, startLimit, optionalAuth, async (req, res) => {
  const link = req.body?.link === true;
  if (link && !req.user) return res.status(401).json({ error: "Avval tizimga kiring" });
  const r = await startLogin({ ip: req.ip, userAgent: req.headers["user-agent"], linkUserId: link ? req.user.id : null });
  res.status(201).json(r);
});

telegramRouter.post("/poll", needEnabled, pollLimit, optionalAuth, async (req, res) => {
  const p = z.object({ token: z.string().max(80), pollSecret: z.string().max(80) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const r = await pollLogin(p.data.token, p.data.pollSecret);
  if (r.status === "invalid") return res.status(404).json({ status: "invalid" });
  if (r.status !== "authorized") return res.json({ status: r.status, error: r.error });
  const row = r.row;

  if (row.link_user_id) {   // ulash: faqat o'sha foydalanuvchining brauzeri
    if (!req.user || req.user.id !== row.link_user_id) return res.status(403).json({ status: "failed", error: "Bu so'rov boshqa akkaunt uchun" });
    const { rows } = await query("select * from users where id = $1", [req.user.id]);
    return res.json({ status: "ok", linked: true, user: await withGroups(rows[0]) });
  }

  // kirish: Telegram ID bo'yicha topiladi, bo'lmasa yangi akkaunt ochiladi
  let user = (await query("select * from users where telegram_id = $1", [row.telegram_id])).rows[0];
  let created = false;
  if (!user) {
    const username = await freeLogin(toLogin(row.telegram_name));
    user = (await query("insert into users (name, username, telegram_id) values ($1,$2,$3) returning *", [row.telegram_name, username, row.telegram_id])).rows[0];
    created = true;
  }
  setSession(res, user);
  res.json({ status: "ok", created, user: await withGroups(user) });
});

// Telegram'ni ajratish (parol o'rnatilgan bo'lsa): akkauntdan kirish yo'li yo'qolmasligi uchun
telegramRouter.post("/unlink", requireAuth, async (req, res) => {
  if (!req.user.password_hash) return res.status(400).json({ error: "Avval parol o'rnating, aks holda akkauntga kira olmaysiz" });
  await query("update users set telegram_id = null where id = $1", [req.user.id]);
  res.json({ ok: true });
});
