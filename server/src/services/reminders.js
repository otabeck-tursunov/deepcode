// Telegram eslatmalari: bugungi kartochkalar va vazifa muddati. Har kim sozlamada o'chirib qo'ya oladi.
// Har eslatma bir marta yuboriladi (notifications_sent jadvali). Bitta server nusxasi ishlaydi deb faraz qilinadi.
import { query } from "../db/pool.js";
import { config } from "../config.js";
import { telegramEnabled, tg } from "./telegram.js";
import { cardQueue } from "./progress.js";
import { dayStart, nextDayStart, tashkentDay } from "./dates.js";
import { groupAssignments, loadUserData, assignmentState } from "./assignments.js";

const hourOf = (now) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", hour12: false }).format(now));
const REMINDER_HOUR = () => Number(process.env.REMINDER_HOUR || 10);
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
function fmtDue(value) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(value)).map((x) => [x.type, x.value]));
  return `${p.day}-${MONTHS[Number(p.month) - 1]}, ${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
}
const link = (path) => `${config.appOrigin.replace(/\/$/, "")}${path}`;

async function claim(userId, kind, ref) {
  const r = await query("insert into notifications_sent (user_id, kind, ref) values ($1,$2,$3) on conflict do nothing returning 1", [userId, kind, ref]);
  return r.rowCount > 0;
}

export async function runReminders(now = new Date(), send = (chatId, text) => tg("sendMessage", { chat_id: chatId, text })) {
  const sent = { cards: 0, deadline: 0 };
  const recipients = (await query("select * from users where telegram_id is not null and notify")).rows;
  if (!recipients.length) return sent;
  const day = tashkentDay(now);

  // 1) Bugungi kartochkalar: kuniga bir marta, 10:00 dan 20:00 gacha, hali takrorlamagan bo'lsa
  if (hourOf(now) >= REMINDER_HOUR() && hourOf(now) < 20) {   // kechasi bezovta qilinmaydi
    for (const u of recipients) {
      if ((await query("select 1 from notifications_sent where user_id = $1 and kind = 'cards' and ref = $2", [u.id, day])).rowCount) continue;
      const q = await cardQueue(u, now);
      const reviewed = (await query("select 1 from card_reviews where user_id = $1 and reviewed_at >= $2 and reviewed_at < $3 limit 1", [u.id, dayStart(day), nextDayStart(day)])).rowCount;
      const n = q.due.length + q.fresh.length;
      if (!n || reviewed) continue;
      if (await claim(u.id, "cards", day)) {
        await send(u.telegram_id, `Bugun ${n} ta kartochka sizni kutyapti. Takrorlash — eng yaxshi yodlash usuli.\n${link("/takrorlash")}\n\nEslatmalarni profil sozlamalarida o'chirish mumkin.`).then(() => sent.cards++).catch((e) => console.error("eslatma:", e.message));
      }
    }
  }

  // 2) Vazifa muddati: 24 soat qolganda, hali tugatmagan o'quvchilarga
  const soon = (await query("select a.*, g.language, g.name as group_name from assignments a join groups g on g.id = a.group_id where g.archived_at is null and a.due_at > $1 and a.due_at <= $2", [now, new Date(now.getTime() + 24 * 3600_000)])).rows;
  for (const a of soon) {
    const full = (await groupAssignments(a.group_id)).find((x) => x.id === a.id);
    const ids = (await query("select user_id from group_members where group_id = $1", [a.group_id])).rows.map((r) => r.user_id);
    const targets = recipients.filter((u) => ids.includes(u.id));
    if (!targets.length) continue;
    const data = await loadUserData(targets.map((u) => u.id));
    for (const u of targets) {
      const st = assignmentState(data.get(u.id), full, a.language ? [a.language] : null);
      if (st.state === "ontime" || st.state === "late") continue;
      if (await claim(u.id, "deadline", String(a.id))) {
        const when = fmtDue(a.due_at);
        await send(u.telegram_id, `«${a.title}» vazifasi muddati yaqin: ${when} (${a.group_name}). Bajarilgan: ${st.done}/${st.total}.\n${link("/bugun")}`).then(() => sent.deadline++).catch((e) => console.error("eslatma:", e.message));
      }
    }
  }
  return sent;
}

export function startReminderLoop() {
  if (!telegramEnabled()) return;
  const tick = () => runReminders().catch((e) => console.error("eslatmalar:", e.message));
  setInterval(tick, 10 * 60_000).unref();
  setTimeout(tick, 30_000).unref();
}
