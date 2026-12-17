import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../lib/api.js";
import Avatar from "../../components/Avatar.jsx";
import Icon from "../../components/Icons.jsx";
import { fmtDate } from "../../lib/format.js";

const TABS = [["umumiy", "Umumiy"], ["foydalanuvchilar", "Foydalanuvchilar"], ["oxshash", "O'xshash kod"]];
const ROLES = { learner: "O'quvchi", teacher: "Ustoz", admin: "Admin" };
const ROLE_STYLE = { learner: "bg-sunken text-muted", teacher: "bg-info-soft text-info-text", admin: "bg-brand-soft text-brand-text" };
const ago = (d) => { if (!d) return "faol bo'lmagan"; const n = Math.floor((Date.now() - new Date(d)) / 864e5); return n <= 0 ? "bugun" : `${n} kun oldin`; };

const Stat = ({ label, value, hint, warn }) => (
  <div className="rounded-xl border border-line bg-surface p-4">
    <p className={`text-2xl font-bold tabular-nums ${warn ? "text-warn-text" : ""}`}>{value}</p>
    <p className="text-sm">{label}</p>{hint && <p className="text-xs text-muted">{hint}</p>}
  </div>);

function Overview() {
  const [s, setS] = useState(null);
  useEffect(() => { api("/admin/stats").then(setS); }, []);
  if (!s) return <p className="text-muted">Yuklanmoqda…</p>;
  return (
    <div className="flex flex-col gap-5">
      <section><h2 className="eyebrow mb-2 !text-[13px]">Foydalanuvchilar</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Jami" value={s.users.total} hint={`${s.users.new7} tasi so'nggi 7 kunda`} />
          <Stat label="Faol (7 kun)" value={s.users.active7} hint="masala, takrorlash yoki quiz" />
          <Stat label="Ustozlar" value={s.users.teachers} hint={`${s.users.admins} ta admin`} />
          <Stat label="Telegram ulangan" value={s.users.telegram} hint={`${s.users.hidden} tasi reytingdan yashirin`} />
        </div></section>
      <section><h2 className="eyebrow mb-2 !text-[13px]">Faoliyat</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Yuborilgan yechimlar" value={s.submissions} />
          <Stat label="Judge navbatida" value={s.pending} warn={s.pending > 20} hint={s.pending > 20 ? "navbat uzun: judge ishlayaptimi?" : "kutayotgan yechimlar"} />
          <Stat label="Guruhlar" value={s.groups} hint={`${s.assignments} ta vazifa`} />
          <Stat label="Tugagan quizlar" value={s.quizzes} />
        </div></section>
    </div>);
}

function Users() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") || "", role = sp.get("rol") || "", page = Number(sp.get("sahifa") || 0);
  const [text, setText] = useState(q);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [pw, setPw] = useState(null);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== "sahifa") n.delete("sahifa"); setSp(n, { replace: true }); };
  const load = useCallback(() => api(`/admin/users?q=${encodeURIComponent(q)}&role=${role}&page=${page}`).then(setData).catch((e) => setError(e.message)), [q, role, page]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setTimeout(() => text !== q && set("q", text.trim()), 350); return () => clearTimeout(t); }, [text]); // eslint-disable-line

  const act = async (fn) => { setError(""); try { await fn(); await load(); } catch (e) { setError(e.message); } };
  const post = (u, path, body) => api(`/admin/users/${u.username}/${path}`, { method: "POST", body });
  const changeRole = (u, r) => confirm(`${u.name}: «${ROLES[u.role]}» → «${ROLES[r]}». Davom etasizmi?`) && act(() => post(u, "role", { role: r }));
  const rename = (u) => { const n = prompt("Yangi ism:", u.name); if (n && n.trim() && n.trim() !== u.name) act(() => post(u, "rename", { name: n.trim() })); };
  const clear = (u) => confirm(`${u.name}ning rasmi va bio'si olib tashlansinmi?`) && act(() => post(u, "clear-profile", {}));
  const temp = (u) => confirm(`${u.name} uchun vaqtincha parol yaratilsinmi? Eski parol va kirishlar bekor bo'ladi.`) && act(async () => setPw({ name: u.name, ...(await post(u, "temp-password", {})), username: u.username }));

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <label className="relative min-w-52 flex-1"><span className="sr-only">Qidirish</span>
          <input className="input !pl-3" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ism yoki login bo'yicha qidirish" maxLength={60} /></label>
        <div className="seg" role="group" aria-label="Rol">{[["", "Hammasi"], ["learner", "O'quvchi"], ["teacher", "Ustoz"], ["admin", "Admin"]].map(([k, t]) => <button key={k} aria-pressed={role === k} onClick={() => set("rol", k)}>{t}</button>)}</div>
      </div>
      {error && <p role="alert" className="mb-3 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad-text">{error}</p>}
      {pw && <div role="status" className="mb-3 rounded-xl border border-ok-text/40 bg-ok-soft p-4 text-sm text-ok-text"><p><b>{pw.name}</b> uchun vaqtincha parol (faqat hozir ko'rinadi):</p><p className="my-1 font-mono text-xl font-bold tracking-wider">{pw.password}</p><p>Login: <b className="font-mono">{pw.username.toUpperCase()}</b></p><button className="btn btn-quiet btn-sm mt-2" onClick={() => setPw(null)}>Yopish</button></div>}
      {!data ? <p className="text-muted">Yuklanmoqda…</p> : data.users.length === 0 ? <div className="card text-center text-muted">Hech kim topilmadi.</div> : (
        <ul className="flex flex-col gap-2">
          {data.users.map((u) => (
            <li key={u.id} className="card flex flex-wrap items-center gap-3 !p-3">
              <Avatar user={u} size={40} />
              <div className="min-w-0 flex-1 basis-48">
                <p className="flex flex-wrap items-center gap-1.5"><Link to={`/u/${u.username}`} className="truncate font-medium hover:underline">{u.name}</Link>
                  <span className={`badge ${ROLE_STYLE[u.role]}`}>{ROLES[u.role]}</span>
                  {u.hidden && <span className="badge bg-warn-soft text-warn-text">yashirin</span>}
                  {u.hasTelegram && <span className="badge bg-info-soft text-info-text">Telegram</span>}</p>
                <p className="text-xs text-muted"><span className="font-mono">{u.username}</span> · {u.title}, {u.points} ball · qo'shilgan {fmtDate(u.createdAt, { time: false })} · {ago(u.lastActive)}</p>
              </div>
              <label className="sr-only" htmlFor={`rol-${u.id}`}>Rol</label>
              <select id={`rol-${u.id}`} className="input !min-h-9 !w-auto !py-1 text-sm" value={u.role} onChange={(e) => changeRole(u, e.target.value)}>
                {Object.entries(ROLES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
              <div className="flex flex-wrap gap-1">
                <button className="btn btn-quiet btn-sm" onClick={() => act(() => post(u, "hidden", { hidden: !u.hidden }))}>{u.hidden ? "Reytingga qaytarish" : "Reytingdan yashirish"}</button>
                <button className="btn btn-quiet btn-sm" onClick={() => rename(u)}>Ismni o'zgartirish</button>
                {u.avatarV > 0 && <button className="btn btn-quiet btn-sm" onClick={() => clear(u)}>Rasmni olib tashlash</button>}
                <button className="btn btn-quiet btn-sm" onClick={() => temp(u)}>Vaqtincha parol</button>
              </div>
            </li>))}
        </ul>)}
      {data && (
        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
          <span>Jami: {data.total}</span>
          {page > 0 && <button className="btn btn-ghost btn-sm ml-auto" onClick={() => set("sahifa", String(page - 1))}><Icon name="arrowLeft" size={15} />Oldingi</button>}
          {(page + 1) * data.pageSize < data.total && <button className={`btn btn-ghost btn-sm ${page > 0 ? "" : "ml-auto"}`} onClick={() => set("sahifa", String(page + 1))}>Keyingi<Icon name="arrowRight" size={15} /></button>}
        </div>)}
    </div>);
}

function Similar() {
  const [d, setD] = useState(null);
  useEffect(() => { api("/admin/similar").then(setD); }, []);
  if (!d) return <p className="text-muted">Yuklanmoqda…</p>;
  return (
    <div className="card !p-4">
      <h2 className="mb-1 !text-base">O'xshash kod <span className="text-sm font-normal text-muted">({d.groups.length})</span></h2>
      <p className="mb-3 text-sm text-muted">Medium va Hard masalada kodi bir xil (izoh va bo'shliqsiz) bo'lgan foydalanuvchilar. Ball avtomatik olinmaydi: qaror sizniki.</p>
      {d.groups.length === 0 ? <p className="text-sm text-ok-text">O'xshash kod topilmadi.</p> : (
        <ul className="flex flex-col gap-1.5 text-sm">{d.groups.map((g, i) => <li key={i}><b>{g.title}:</b> <span className="text-muted">{g.users.join(", ")}</span></li>)}</ul>)}
    </div>);
}

export default function Admin() {
  const [sp, setSp] = useSearchParams();
  const tab = sp.get("tab") || "umumiy";
  return (
    <div>
      <div className="mb-5"><h1 className="flex items-center gap-2"><Icon name="shield" className="text-brand-text" size={24} />Admin</h1><p className="text-muted">Foydalanuvchilar, rollar va tizim holati.</p></div>
      <div className="seg mb-5 max-w-full overflow-x-auto" role="tablist">{TABS.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k })}>{t}</button>)}</div>
      {tab === "umumiy" && <Overview />}
      {tab === "foydalanuvchilar" && <Users />}
      {tab === "oxshash" && <Similar />}
    </div>);
}
