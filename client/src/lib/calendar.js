// Faollik kalendari tartibi (sof funksiyalar, testlanadi)
export const CELL = 12, GAP = 3, STEP = CELL + GAP, MONTH_GAP = 12, LEFT = 30, TOP = 34;

export const utc = (iso) => new Date(iso + "T00:00:00Z");
export const iso = (d) => d.toISOString().slice(0, 10);
export const add = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };
export const level = (n) => (n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);
export const row = (d) => (d.getUTCDay() + 6) % 7; // dushanba = 0

// Oxirgi 365 kun (bugun ham), har oy alohida blok. Bugundan keyingi kunlar chizilmaydi.
export function layout(todayIso) {
  const today = utc(todayIso);
  const first = add(today, -364);
  const blocks = [];
  for (let d = first; d <= today; d = add(d, 1)) {
    const key = d.getUTCFullYear() * 12 + d.getUTCMonth();
    let b = blocks[blocks.length - 1];
    if (!b || b.key !== key) { b = { key, year: d.getUTCFullYear(), month: d.getUTCMonth(), firstRow: row(d), days: [] }; blocks.push(b); }
    b.days.push(iso(d));
  }
  let x = LEFT;
  for (const b of blocks) {
    b.cols = Math.floor((b.firstRow + b.days.length - 1) / 7) + 1;
    b.x = x;
    x += b.cols * STEP + MONTH_GAP;
  }
  return { blocks, width: x - MONTH_GAP + 2, first: iso(first) };
}

