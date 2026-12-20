// judge servisi: faqat JUDGE_TOKEN bor. Baza manzili va boshqa maxfiy kalitlar bu yerda bo'lmaydi.
import http from "node:http";
import crypto from "node:crypto";
import { runJob } from "./judge.mjs";

const TOKEN = process.env.JUDGE_TOKEN;
if (!TOKEN) { console.error("JUDGE_TOKEN kerak"); process.exit(1); }
const PORT = Number(process.env.PORT || 4000);

// Bir vaqtda 1 ta jarayon, qolganlari navbatda
let tail = Promise.resolve();
const enqueue = (fn) => { const p = tail.then(fn, fn); tail = p.catch(() => {}); return p; };

const okToken = (header = "") => {
  const a = Buffer.from(header.replace(/^Bearer /, "")), b = Buffer.from(TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const server = http.createServer(async (req, res) => {
  const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
  if (req.method === "GET" && req.url === "/health") return send(200, { ok: true });
  if (req.method !== "POST" || req.url !== "/run") return send(404, { error: "not found" });
  if (!okToken(req.headers.authorization)) return send(401, { error: "unauthorized" });
  let body = ""; let tooBig = false;
  for await (const chunk of req) { body += chunk; if (body.length > 2_000_000) { tooBig = true; break; } }
  if (tooBig) return send(413, { error: "too large" });
  let job;
  try { job = JSON.parse(body); } catch { return send(400, { error: "bad json" }); }
  const { language, code, fn, args, timeLimitMs, io } = job;
  if (!["python", "javascript"].includes(language) || typeof code !== "string" || code.length > 20_000 || typeof fn !== "string" || !/^[A-Za-z_]\w*$/.test(fn) || !Array.isArray(args))
    return send(400, { error: "bad job" });
  const result = await enqueue(() => runJob({ language, code, fn, args, io: io === true, timeLimitMs: Math.min(Number(timeLimitMs) || 2000, 10_000) }));
  console.log(`job ${language} ${fn}: ${result.status}, natijalar=${result.results.length}${result.err ? ", stderr=" + JSON.stringify(result.err.slice(0, 200)) : ""}`);
  send(200, result);
});

if (process.argv[1]?.endsWith("server.mjs")) server.listen(PORT, () => console.log(`judge: :${PORT}`));
