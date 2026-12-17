// Jonli quiz xonasi: holatni faqat server o'zgartiradi.
// lobby → question → reveal → (question ...) → finished
import { publicQuestion } from "./content.js";

export const REVEAL_PAUSE_MS = Number(process.env.LIVE_REVEAL_PAUSE_MS || 5000);   // duelda keyingi savolga o'tish (sinov uchun o'zgartiriladi)
export const GRACE_MS = 500;           // tarmoq uchun qo'shimcha vaqt
export const HOST_AWAY_MS = Number(process.env.LIVE_HOST_AWAY_MS || 120_000);   // xona egasi 2 daqiqa qaytmasa, o'yin tugaydi
export const LIMITS = { duel: { min: 2, max: 4 }, class: { min: 2, max: 40 } };

// to'g'ri javob: 500 + round(500 * (1 - sarflangan_ms / limit_ms)); noto'g'ri yoki javobsiz: 0
export function pointsFor(correct, elapsedMs, limitMs) {
  if (!correct) return 0;
  const used = Math.min(Math.max(elapsedMs, 0), limitMs);
  return 500 + Math.round(500 * (1 - used / limitMs));
}

// Teng ballda to'g'ri javobi ko'p, keyin vaqti kam o'yinchi yuqorida. To'liq teng bo'lsa — teng o'rin.
export function rankPlayers(players) {
  const sorted = [...players].sort((a, b) => b.score - a.score || b.correct - a.correct || a.ms - b.ms);
  let place = 0;
  return sorted.map((p, i) => {
    const prev = sorted[i - 1];
    if (!prev || prev.score !== p.score || prev.correct !== p.correct || prev.ms !== p.ms) place = i + 1;
    return { player: p, place };
  });
}

const alive = (p) => p.sockets.size > 0;

export class Room {
  constructor({ code, quiz, mode, host, group, io, onFinish }) {
    Object.assign(this, { code, quiz, mode, io, onFinish });
    this.host = { userId: host.id, name: host.name, sockets: new Set() };
    this.group = group ?? null;
    this.questions = quiz.questions;
    this.status = "lobby";
    this.index = -1;
    this.players = new Map();
    this.timers = {};
    this.createdAt = Date.now();
    this.lastReveal = null;
    this.finished = null;
    this.startedAt = null;
  }

  get isDuel() { return this.mode === "duel"; }
  get question() { return this.questions[this.index]; }
  get limitMs() { return (this.question.seconds ?? 20) * 1000; }
  playerList() { return [...this.players.values()]; }

  // ---- ulanish ----
  join(user, socketId) {
    const isHost = user.id === this.host.userId;
    const replaced = [];
    if (isHost && !this.isDuel) {
      replaced.push(...this.host.sockets); this.host.sockets = new Set([socketId]);
      this.hostBack();
      return { role: "host", replaced };
    }
    let p = this.players.get(user.id);
    if (!p) {
      if (this.status !== "lobby") return { error: "O'yin allaqachon boshlangan" };
      if (this.players.size >= LIMITS[this.mode].max) return { error: "Xona to'lgan" };
      p = { userId: user.id, name: user.name, sockets: new Set(), score: 0, correct: 0, ms: 0, answers: new Map() };
      this.players.set(user.id, p);
    }
    replaced.push(...p.sockets);     // bir akkaunt ikki oynada: oxirgisi ishlaydi
    p.sockets = new Set([socketId]);
    if (isHost) { this.host.sockets = p.sockets; this.hostBack(); }
    return { role: isHost ? "host" : "player", replaced };
  }

  disconnect(userId, socketId) {
    const isHost = userId === this.host.userId;
    if (isHost && !this.isDuel) {
      this.host.sockets.delete(socketId);
      if (!this.host.sockets.size) this.hostAway();
      return;
    }
    const p = this.players.get(userId);
    if (!p) return;
    p.sockets.delete(socketId);
    if (isHost && !p.sockets.size) this.hostAway();
    if (this.status === "question") this.maybeRevealEarly();
  }

  hostAway() {
    if (this.status === "finished" || this.timers.away) return;
    this.timers.away = setTimeout(() => this.finish("host_away"), HOST_AWAY_MS);
    this.timers.away.unref?.();
  }
  hostBack() { clearTimeout(this.timers.away); this.timers.away = null; }

  // ---- o'yin ----
  start(userId) {
    if (userId !== this.host.userId) return "Faqat xona egasi boshlay oladi";
    if (this.status !== "lobby") return "O'yin allaqachon boshlangan";
    const n = this.players.size;
    if (n < LIMITS[this.mode].min) return `Kamida ${LIMITS[this.mode].min} o'yinchi kerak`;
    this.startedAt = new Date();
    this.showQuestion(0);
    return null;
  }

  showQuestion(i) {
    clearTimeout(this.timers.auto);
    this.index = i;
    this.status = "question";
    this.qStart = Date.now();
    this.timers.q = setTimeout(() => this.reveal(), this.limitMs + GRACE_MS);
    this.timers.q.unref?.();
    this.broadcastQuestion();
  }

  questionPayload(now = Date.now()) {
    const q = this.question;
    return { index: this.index, total: this.questions.length, id: q.id, prompt: q.prompt, code: q.code ?? null, options: q.options, limitMs: this.limitMs, remainingMs: Math.max(0, this.limitMs - (now - this.qStart)), language: q.language };
  }

  submit(userId, questionId, choice) {
    const p = this.players.get(userId);
    if (!p) return "Siz o'yinchi emassiz";
    if (this.status !== "question" || this.question.id !== questionId) return "Bu savol endi yopiq";
    if (p.answers.has(questionId)) return "Bir savolga bir marta javob beriladi";
    const elapsed = Date.now() - this.qStart;           // vaqtni server o'lchaydi
    if (elapsed > this.limitMs + GRACE_MS) return "Vaqt tugadi";
    const valid = Number.isInteger(choice) && choice >= 0 && choice < this.question.options.length ? choice : null;
    const correct = valid === this.question.correct;
    const ms = Math.min(elapsed, this.limitMs);
    const pts = pointsFor(correct, ms, this.limitMs);
    p.answers.set(questionId, { choice: valid, correct, points: pts, ms });
    p.score += pts; p.ms += ms; if (correct) p.correct += 1;
    this.emitHost("room:progress", { answered: this.answeredCount(), total: this.players.size });
    this.maybeRevealEarly();
    return null;
  }

  answeredCount() { return this.playerList().filter((p) => p.answers.has(this.question.id)).length; }
  // Hamma ulangan o'yinchi javob bergan bo'lsa, kutmasdan oshkor qilinadi
  maybeRevealEarly() {
    if (this.status !== "question") return;
    const live = this.playerList().filter(alive);
    if (live.length && live.every((p) => p.answers.has(this.question.id))) this.reveal();
  }

  reveal() {
    if (this.status !== "question") return;
    clearTimeout(this.timers.q);
    this.status = "reveal";
    const q = this.question;
    const counts = q.options.map(() => 0);
    for (const p of this.players.values()) { const a = p.answers.get(q.id); if (a && a.choice != null) counts[a.choice]++; }
    this.revealInfo = { index: this.index, correct: q.correct, explanation: q.explanation ?? "", counts };
    const ranked = rankPlayers(this.playerList());
    this.top5 = ranked.slice(0, 5).map(({ player, place }) => ({ name: player.name, score: player.score, place }));
    this.places = new Map(ranked.map(({ player, place }) => [player.userId, place]));
    this.broadcastReveal();
    const last = this.index >= this.questions.length - 1;
    if (this.isDuel) {  // duelda o'zi o'tadi, sinfda ustoz bosadi
      this.timers.auto = setTimeout(() => (last ? this.finish("done") : this.showQuestion(this.index + 1)), REVEAL_PAUSE_MS);
      this.timers.auto.unref?.();
    }
  }

  next(userId) {
    if (userId !== this.host.userId) return "Faqat xona egasi";
    if (this.status === "question") { this.reveal(); return null; }
    if (this.status !== "reveal") return "Hozir o'tib bo'lmaydi";
    clearTimeout(this.timers.auto);
    if (this.index >= this.questions.length - 1) this.finish("done"); else this.showQuestion(this.index + 1);
    return null;
  }

  async finish(reason) {
    if (this.status === "finished") return;
    this.status = "finished";
    for (const t of Object.values(this.timers)) clearTimeout(t);
    this.reason = reason;
    this.ranked = rankPlayers(this.playerList());
    try { this.finished = await this.onFinish(this); } catch (e) { console.error("jonli quiz saqlanmadi:", e); this.finished = { extras: {} }; }
    for (const p of this.players.values()) this.emitUser(p, "room:finished", this.finishedPayload(p.userId));
    if (!this.isDuel) this.emitHost("room:finished", this.finishedPayload(null)); // duelda xona egasi ham o'yinchi: o'z natijasini oldi
  }

  // ---- yuborish ----
  emitUser(p, event, payload) { for (const id of p.sockets) this.io.to(id).emit(event, payload); }
  emitHost(event, payload) {
    if (this.isDuel) { const p = this.players.get(this.host.userId); if (p) this.emitUser(p, event, payload); }
    else for (const id of this.host.sockets) this.io.to(id).emit(event, payload);
  }
  broadcastQuestion() {
    const payload = this.questionPayload();
    for (const p of this.players.values()) this.emitUser(p, "question:show", payload);
    if (!this.isDuel) for (const id of this.host.sockets) this.io.to(id).emit("question:show", payload);
  }
  revealPayload(userId) {
    const mine = userId != null ? this.players.get(userId)?.answers.get(this.question.id) : null;
    return { ...this.revealInfo, myChoice: mine?.choice ?? null, myPoints: mine?.points ?? 0, myScore: userId != null ? this.players.get(userId)?.score ?? 0 : null, myPlace: userId != null ? this.places.get(userId) ?? null : null, top5: this.top5, last: this.index >= this.questions.length - 1, auto: this.isDuel };
  }
  broadcastReveal() {
    for (const p of this.players.values()) this.emitUser(p, "question:reveal", this.revealPayload(p.userId));
    if (!this.isDuel) for (const id of this.host.sockets) this.io.to(id).emit("question:reveal", this.revealPayload(null));
  }

  finishedPayload(userId) {
    const places = this.ranked.map(({ player, place }) => ({ place, name: player.name, score: player.score, correctCount: player.correct, isMe: player.userId === userId }));
    const extra = userId != null ? this.finished?.extras?.[userId] ?? {} : {};
    const mistakes = userId != null ? this.questions.filter((q) => { const a = this.players.get(userId)?.answers.get(q.id); return !a || !a.correct; }).map((q) => {
      const a = this.players.get(userId).answers.get(q.id);
      return { questionId: q.id, prompt: q.prompt, code: q.code ?? null, options: q.options, chosen: a?.choice ?? null, correct: q.correct, explanation: q.explanation ?? "" };
    }) : [];
    return { places, mistakes, recommended: extra.recommended ?? null, points: extra.points ?? null, reason: this.reason, total: this.questions.length, mode: this.mode };
  }

  // ---- to'liq holat: kirganda va qayta ulanganda ----
  stateFor(userId) {
    const isHost = userId === this.host.userId;
    const role = isHost ? "host" : "player";
    const me = this.players.get(userId);
    const st = {
      code: this.code, mode: this.mode, status: this.status, role, hostIsPlayer: this.isDuel,
      quiz: { slug: this.quiz.slug, title: this.quiz.title, total: this.questions.length },
      hostName: this.host.name, groupName: this.group?.name ?? null,
      limits: LIMITS[this.mode],
      players: this.playerList().map((p) => ({ name: p.name, score: p.score, connected: alive(p), isMe: p.userId === userId })),
      me: me ? { score: me.score } : null,
    };
    if (this.status === "question" || this.status === "reveal") st.question = this.questionPayload();  // oshkor qilish bosqichida ham savol matni kerak
    if (this.status === "question") {
      st.answeredCount = this.answeredCount();
      st.myAnswer = me?.answers.get(this.question.id)?.choice ?? undefined;
      st.answered = !!me?.answers.has(this.question.id);
    }
    if (this.status === "reveal") st.reveal = this.revealPayload(me ? userId : null);
    if (this.status === "finished") st.finished = this.finishedPayload(me ? userId : null);
    return st;
  }

  destroy() { for (const t of Object.values(this.timers)) clearTimeout(t); }
}

// Faqat savol matnlarini jo'natish uchun (to'g'ri javobsiz)
export const questionForClient = publicQuestion;
