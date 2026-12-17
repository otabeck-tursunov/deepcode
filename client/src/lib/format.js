const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

// "16-dekabr, 14:30" (Toshkent vaqti). Brauzerning o'zbek locale'iga tayanmaymiz: u hamma joyda ham yo'q.
export function fmtDate(value, { time = true } = {}) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(value)).map((p) => [p.type, p.value]));
  const hh = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.day}-${MONTHS[Number(parts.month) - 1]}${time ? `, ${hh}:${parts.minute}` : ""}`;
}
