import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { query } from "../db/pool.js";

const COOKIE = "token";
const NINETY_DAYS = 90 * 24 * 3600 * 1000;

export function setSession(res, user) {
  const token = jwt.sign({ id: user.id, v: user.token_version }, config.jwtSecret, { expiresIn: "90d" });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: config.isProd, maxAge: NINETY_DAYS, path: "/" });
}
export const clearSession = (res) => res.clearCookie(COOKIE, { path: "/" });

function readCookie(req, name) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
}

export async function userFromRequest(req) {
  const token = readCookie(req, COOKIE);
  if (!token) return null;
  try {
    const { id, v } = jwt.verify(token, config.jwtSecret);
    const { rows } = await query("select * from users where id = $1", [id]);
    return rows[0] && rows[0].token_version === v ? rows[0] : null;
  } catch { return null; }
}

export const optionalAuth = async (req, _res, next) => {
  try { req.user = await userFromRequest(req); next(); } catch (e) { next(e); }
};
export const requireAuth = async (req, res, next) => {
  try {
    req.user = await userFromRequest(req);
    if (!req.user) return res.status(401).json({ error: "Avval tizimga kiring" });
    next();
  } catch (e) { next(e); }
};
export const publicUser = (u) => ({ id: u.id, name: u.name, username: u.username, role: u.role, language: u.language, startStep: u.start_step, hasTelegram: !!u.telegram_id, hidden: u.hidden_from_rating, notify: u.notify, bio: u.bio ?? "", avatarV: u.avatar_version });
