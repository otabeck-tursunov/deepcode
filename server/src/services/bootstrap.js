import { query } from "../db/pool.js";

// Birinchi adminni tayinlash: ADMIN_LOGINS (vergul bilan) ro'yxatidagi, ro'yxatdan o'tgan akkauntlar admin bo'ladi.
// Bazaga to'g'ridan-to'g'ri ulanish (va uning parolini ko'rish) shart emas. Yangi akkaunt yaratilmaydi.
export async function promoteAdmins(env = process.env.ADMIN_LOGINS) {
  const logins = String(env || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!logins.length) return [];
  const { rows } = await query("update users set role = 'admin' where username = any($1) and role <> 'admin' returning username", [logins]);
  for (const r of rows) console.log(`Admin tayinlandi: ${r.username}`);
  const missing = logins.filter((l) => !rows.some((r) => r.username === l));
  if (missing.length) {
    const exist = new Set((await query("select username from users where username = any($1)", [missing])).rows.map((r) => r.username));
    for (const l of missing) if (!exist.has(l)) console.warn(`ADMIN_LOGINS: "${l}" nomli akkaunt hali yo'q (avval ro'yxatdan o'tish kerak)`);
  }
  return rows.map((r) => r.username);
}
