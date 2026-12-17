import { useState } from "react";
import { CELL, STEP, TOP, layout, level, utc } from "../lib/calendar.js";

const MONTHS = ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];
const MONTHS_FULL = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const WEEKDAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
export function describe(isoDay, d) {
  const dt = utc(isoDay);
  const head = `${dt.getUTCDate()}-${MONTHS_FULL[dt.getUTCMonth()]}, ${WEEKDAYS[dt.getUTCDay()]}`;
  if (!d || d.actions === 0) return `${head}: harakat yo'q`;
  const parts = [];
  if (d.solved) parts.push(`${d.solved} masala`);
  if (d.cards) parts.push(`${d.cards} kartochka`);
  if (d.quizzes) parts.push(`${d.quizzes} quiz`);
  return `${head}: ${parts.join(", ") || `${d.actions} urinish`}`;
}

export default function ActivityCalendar({ data }) {
  const [picked, setPicked] = useState(null);
  const { blocks, width } = layout(data.today);
  const byDay = new Map(data.days.map((d) => [d.day, d]));
  const height = TOP + 7 * STEP;

  return (
    <div>
      <p className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span>Oxirgi bir yilda <b className="text-ink">{data.total} ta harakat</b></span><span>Faol kunlar: <b className="text-ink">{data.activeDays}</b></span><span>Joriy streak: <b className="text-ink">{data.currentStreak}</b></span><span>Eng uzun streak: <b className="text-ink">{data.longestStreak}</b></span>
      </p>
      <div className="overflow-x-auto pb-1" dir="ltr" ref={(el) => el && (el.scrollLeft = el.scrollWidth)}>
        {/* Kenglikka moslanadi (eng kami 72% gacha), undan tor bo'lsa — gorizontal surish */}
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", minWidth: width * 0.72, maxWidth: width, height: "auto" }} role="group" aria-label="Faollik kalendari: oxirgi bir yil" className="block text-muted">
          {[["Du", 0], ["Chor", 2], ["Ju", 4]].map(([t, r]) => <text key={t} x={0} y={TOP + r * STEP + 10} fontSize="10" fill="currentColor">{t}</text>)}
          {blocks.map((b, bi) => (
            <g key={b.key}>
              {(bi === 0 || b.month === 0) && <text x={b.x} y={10} fontSize="10" fontWeight="600" fill="currentColor">{b.year}</text>}
              <text x={b.x} y={25} fontSize="10.5" fontWeight="500" fill="currentColor">{MONTHS[b.month]}</text>
              {b.days.map((day, k) => {
                const r = (b.firstRow + k) % 7, c = Math.floor((b.firstRow + k) / 7);
                const rec = byDay.get(day);
                const text = describe(day, rec);
                const isToday = day === data.today;
                return (
                  <rect key={day} x={b.x + c * STEP} y={TOP + r * STEP} width={CELL} height={CELL} rx={3}
                    fill={`var(--cal-${level(rec?.actions || 0)})`} stroke={isToday ? "var(--ink)" : "none"} strokeWidth={isToday ? 1.5 : 0}
                    tabIndex={0} role="img" aria-label={text} onClick={() => setPicked(text)} onFocus={() => setPicked(text)} onMouseEnter={() => setPicked(text)}>
                    <title>{text}</title>
                  </rect>);
              })}
            </g>))}
        </svg>
      </div>
      <p className="mt-2 min-h-5 text-sm text-muted" aria-live="polite">{picked || "Katakni bosing yoki ustiga boring"}</p>
      <div className="mt-1 flex items-center gap-1 text-xs text-muted">
        Kam
        {[0, 1, 2, 3, 4].map((l) => <span key={l} className="inline-block h-3 w-3 rounded-[3px]" style={{ background: `var(--cal-${l})` }} />)}
        Ko'p
      </div>
    </div>
  );
}
