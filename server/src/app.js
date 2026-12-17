import express from "express";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { config } from "./config.js";
import { authRouter } from "./routes/auth.js";
import { problemsRouter } from "./routes/problems.js";
import { submissionsRouter } from "./routes/submissions.js";
import { usersRouter } from "./routes/users.js";
import { ratingRouter } from "./routes/rating.js";
import { groupsRouter } from "./routes/groups.js";
import { teacherRouter } from "./routes/teacher.js";
import { adminRouter } from "./routes/admin.js";
import { learningRouter } from "./routes/learning.js";
import { cardsRouter } from "./routes/cards.js";
import { quizRouter } from "./routes/quiz.js";
import { todayRouter } from "./routes/today.js";
import { liveRouter } from "./routes/live.js";
import { telegramRouter } from "./routes/telegram.js";
import { loadContent } from "./services/content.js";

const HERE = import.meta.dirname;
const RUNNER_DIR = path.join(HERE, "../runner");
const PYODIDE_DIR = path.resolve(path.dirname(new URL(import.meta.resolve("pyodide/package.json")).pathname.replace(/^\/([A-Za-z]:)/, "$1")));
const CLIENT_DIST = path.join(HERE, "../../client/dist");

export const CSP = {
  js: "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'",
  py: (origin) => `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src ${origin}/pyodide/`,
};

// Pyodide fayllari: bir marta siqiladi, xotirada saqlanadi.
const gzCache = new Map();
function gzipStatic(dir, ext) {
  return (req, res, next) => {
    if (!ext.test(req.path) || !String(req.headers["accept-encoding"] || "").includes("gzip")) return next();
    const file = path.join(dir, path.normalize(req.path));
    if (!file.startsWith(dir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
    let buf = gzCache.get(file);
    if (!buf) gzCache.set(file, (buf = zlib.gzipSync(fs.readFileSync(file), { level: 6 })));
    res.type(path.extname(file)).set({ "Content-Encoding": "gzip", "Cache-Control": "public, max-age=31536000, immutable", Vary: "Accept-Encoding" }).send(buf);
  };
}

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  // Reyting kirmaganlarga va qidiruv tizimlariga ochilmaydi
  app.use((_req, res, next) => { res.set("X-Robots-Tag", "noindex, nofollow"); next(); });
  app.use(express.json({ limit: "300kb" }));
  loadContent(); // kontent xato bo'lsa, server ishga tushmaydi

  app.get("/runner/js-worker.js", (_req, res) => res.set("Content-Security-Policy", CSP.js).type("js").sendFile(path.join(RUNNER_DIR, "js-worker.js")));
  app.get("/runner/py-worker.js", (_req, res) => res.set("Content-Security-Policy", CSP.py(config.appOrigin)).type("js").sendFile(path.join(RUNNER_DIR, "py-worker.js")));

  const pyPrefix = `/pyodide/${config.pyodideVersion}`;
  app.use(pyPrefix, gzipStatic(PYODIDE_DIR, /\.(wasm|m?js|json|zip)$/));
  app.use(pyPrefix, express.static(PYODIDE_DIR, { maxAge: "365d", immutable: true }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/auth/telegram", telegramRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/problems", problemsRouter);
  app.use("/api/submissions", submissionsRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/rating", ratingRouter);
  app.use("/api/groups", groupsRouter);
  app.use("/api/teacher", teacherRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api", learningRouter);
  app.use("/api/cards", cardsRouter);
  app.use("/api/quiz", quizRouter);
  app.use("/api/today", todayRouter);
  app.use("/api/live", liveRouter);
  app.use("/api", (_req, res) => res.status(404).json({ error: "Topilmadi" }));

  if (fs.existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST));
    app.get(/^(?!\/(api|runner|pyodide)\/).*/, (_req, res) => res.sendFile(path.join(CLIENT_DIST, "index.html")));
  }
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Serverda xato" });
  });
  return app;
}
