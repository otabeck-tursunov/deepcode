import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
const dir = "./data";
const pg = new EmbeddedPostgres({ databaseDir: dir, user: "postgres", password: "postgres", port: 5432, persistent: true });
if (!fs.existsSync(dir + "/PG_VERSION")) await pg.initialise();
await pg.start();
try { await pg.createDatabase("yechim"); } catch (e) { if (!/already exists/.test(String(e))) throw e; }
console.log("PostgreSQL tayyor: postgres://postgres:postgres@localhost:5432/yechim");
process.on("SIGINT", async () => { await pg.stop(); process.exit(0); });
setInterval(() => {}, 1 << 30);
