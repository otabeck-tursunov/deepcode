import { fsrs, createEmptyCard, generatorParameters } from "ts-fsrs";

// Qisqa qadamlar o'chiq: "Bildim" keyingi kunlarga suriladi. "Bilmadim" esa shu kuni qaytadi (10 daqiqadan keyin).
const scheduler = fsrs(generatorParameters({ enable_short_term: false, enable_fuzz: false }));
export const AGAIN_MINUTES = 10;

const revive = (c) => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });

export const newState = (now = new Date()) => createEmptyCard(now);

// rating: 1 Bilmadim (Again), 2 Qiynaldim (Hard), 3 Bildim (Good)
export function review(stored, rating, now = new Date()) {
  const card = stored ? revive(stored) : createEmptyCard(now);
  const next = { ...scheduler.next(card, now, rating).card };
  if (rating === 1) next.due = new Date(now.getTime() + AGAIN_MINUTES * 60_000);
  return next;
}
