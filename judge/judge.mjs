import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";

const HERE = import.meta.dirname;
const IS_WIN = process.platform === "win32";
// Jarayon tayyorlanishi uchun chegara (standart 20 soniya). Sekin serverda (masalan bepul reja) oshiriladi.
const BOOT_MS = Number(process.env.JUDGE_BOOT_MS || 20000);
// DENO_BIN — deno dasturining o'ziga yo'l. Berilmasa npm paketidagisi olinadi.
// npm paketi platformaga mos ikkilik faylni alohida paketda beradi (Linux'da `linux-x64-glibc`).
function findDeno() {
  if (process.env.DENO_BIN) return process.env.DENO_BIN;
  const dirs = IS_WIN ? ["win32-x64", "win32-arm64"] : process.platform === "darwin" ? ["darwin-arm64", "darwin-x64"] : ["linux-x64-glibc", "linux-arm64-glibc", "linux-x64", "linux-arm64"];
  for (const d of dirs) {
    const f = path.join(HERE, "node_modules/@deno", d, IS_WIN ? "deno.exe" : "deno");
    if (fs.existsSync(f)) return f;
  }
  return "deno"; // PATH'dan
}
const DENO = findDeno();
const PYODIDE = fs.existsSync(path.join(HERE, "node_modules/pyodide")) ? fs.realpathSync(path.join(HERE, "node_modules/pyodide")) : path.join(HERE, "node_modules/pyodide");

export function runJob({ language, code, fn, args, io = false, timeLimitMs = 2000, memoryLimitMb = 400 }) {
  return new Promise((resolve) => {
    const file = path.join(HERE, language === "python" ? "child-py.mjs" : "child-js.mjs");
    const flags = ["run", "--quiet", "--no-prompt", "--no-remote", "--no-config", "--no-lock", "--v8-flags=--max-old-space-size=128"];
    if (language === "python") flags.push("--allow-read=" + PYODIDE);
    // Maxfiy kalitlar va baza manzili bolaga o'tmaydi: muhit deyarli bo'sh.
    const env = { NO_COLOR: "1", DENO_NO_UPDATE_CHECK: "1", HOME: os.tmpdir(), ...(IS_WIN ? { SystemRoot: process.env.SystemRoot, TEMP: os.tmpdir() } : {}) };
    const child = spawn(DENO, [...flags, file], { env, stdio: ["pipe", "pipe", "pipe"] });
    const results = []; let buf = ""; let size = 0; let timer; let status = "crashed"; let err = ""; let started = false;
    const stop = (s) => { status = s; child.kill("SIGKILL"); };
    const arm = (ms, s) => { clearTimeout(timer); timer = setTimeout(() => stop(s), ms); };
    arm(BOOT_MS, "crashed");
    // Xotira nazorati faqat Linux'da (/proc). Windows'da o'chiq, vaqt chegarasi ishlaydi.
    const watch = setInterval(() => {
      try {
        const pages = Number(fs.readFileSync(`/proc/${child.pid}/statm`, "utf8").split(" ")[1]);
        const mb = (pages * 4096) / 1048576;
        if (mb > memoryLimitMb) stop("memory_limit");
      } catch {}
    }, 50);
    child.on("error", (e) => { err += `spawn: ${e.message}`; console.error("judge spawn xatosi:", e.message, "DENO=", DENO); });
    child.stderr.on("data", (d) => { if (err.length < 2000) err += d; });
    child.stdout.on("data", (d) => {
      size += d.length; if (size > 1_000_000) return stop("output_limit");
      buf += d; const lines = buf.split("\n"); buf = lines.pop();
      for (const line of lines) {
        let m; try { m = JSON.parse(line); } catch { continue; }
        if (m.type === "start") { started = true; arm(timeLimitMs, "time_limit"); }
        if (m.type === "result") { clearTimeout(timer); results.push(m); }
        if (m.type === "done") { clearTimeout(timer); status = "finished"; child.kill("SIGKILL"); }
      }
    });
    child.stdin.on("error", () => {});
    child.on("close", () => {
      clearTimeout(timer);
      clearInterval(watch);
      // Kod ishlay boshlagach yiqilsa, ayb koddan. Boshlanmasdan yiqilsa ("crashed"), ish navbatga qaytariladi.
      if (status === "crashed" && started) status = /out of memory/i.test(err) ? "memory_limit" : "runtime_error";
      resolve({ status, results, err: err.slice(0, 300) });
    });
    child.stdin.end(JSON.stringify({ code, fn, args, io }));
  });
}
