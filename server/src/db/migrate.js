import fs from "node:fs";
import path from "node:path";
import { db } from "./pool.js";
const dir = path.join(import.meta.dirname, "migrations");
const pool = db();
await pool.query("create table if not exists migrations (name text primary key, applied_at timestamptz not null default now())");
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  const done = await pool.query("select 1 from migrations where name = $1", [file]);
  if (done.rowCount) continue;
  await pool.query("begin");
  try {
    await pool.query(fs.readFileSync(path.join(dir, file), "utf8"));
    await pool.query("insert into migrations (name) values ($1)", [file]);
    await pool.query("commit");
    console.log("qo'llandi:", file);
  } catch (e) {
    await pool.query("rollback");
    throw e;
  }
}
await pool.end();
