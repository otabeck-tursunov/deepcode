// Kun hisoblanadi: yangi masala >=1, yoki kartochka >=10, yoki quiz >=1.
export const dayCounts = (d) => d.solved >= 1 || d.cards >= 10 || d.quizzes >= 1;

export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// today — Toshkent sanasi ("YYYY-MM-DD")
export function streaks(days, today) {
  const ok = new Set(days.filter(dayCounts).map((d) => d.day));
  let current = 0;
  let cursor = ok.has(today) ? today : addDays(today, -1);
  while (ok.has(cursor)) { current++; cursor = addDays(cursor, -1); }
  let longest = 0, run = 0, prev = null;
  for (const day of [...ok].sort()) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = day;
  }
  return { current, longest };
}

export function tashkentDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(date);
}
