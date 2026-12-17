// npm run create-admin -- <login> <parol>   (yoki ADMIN_LOGIN / ADMIN_PASSWORD muhit o'zgaruvchilari)
import bcrypt from "bcrypt";
import { query, db } from "../server/src/db/pool.js";

const login = (process.argv[2] || process.env.ADMIN_LOGIN || "").trim().toLowerCase();
const password = process.argv[3] || process.env.ADMIN_PASSWORD || "";
if (!login || password.length < 8) {
  console.error("Foydalanish: npm run create-admin -- <login> <parol (kamida 8 belgi)>");
  process.exit(1);
}
const hash = await bcrypt.hash(password, 10);
await query(
  `insert into users (name, username, password_hash, role) values ($1, $1, $2, 'admin')
   on conflict (username) do update set role = 'admin', password_hash = $2, token_version = users.token_version + 1`,
  [login, hash]);
console.log(`Admin tayyor: ${login}`);
await db().end();
