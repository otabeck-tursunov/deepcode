import pg from "pg";
import { config } from "../config.js";
let pool;
export function db() {
  if (!pool) pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
  return pool;
}
export const query = (text, params) => db().query(text, params);
