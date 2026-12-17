// Barcha "kun" hisoblari Toshkent vaqti (UTC+5, yozgi vaqt yo'q) bo'yicha
import { tashkentDay, addDays } from "./streak.js";
export { tashkentDay, addDays };
export const dayStart = (day) => new Date(`${day}T00:00:00+05:00`);
export const nextDayStart = (day) => dayStart(addDays(day, 1));

// Sana bo'yicha doimiy aralashtirish (hamma uchun bir xil kunlik quiz)
export function seededShuffle(list, seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
