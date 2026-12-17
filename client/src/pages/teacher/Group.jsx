import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../../lib/api.js";
import Avatar from "../../components/Avatar.jsx";
import { fmtDate } from "../../lib/format.js";
import Icon from "../../components/Icons.jsx";
import AssignmentForm from "./AssignmentForm.jsx";
import QrCode from "../../components/QrCode.jsx";

const TABS = [["jadval", "Jadval"], ["oquvchilar", "O'quvchilar"], ["vazifalar", "Vazifalar"], ["diqqat", "Yordam kerak"], ["havola", "Havola"]];
const fmt = fmtDate;
const ago = (d) => { if (!d) return "faol bo'lmagan"; const n = Math.floor((Date.now() - new Date(d)) / 864e5); return n <= 0 ? "bugun" : `${n} kun oldin`; };

function Cell({ c }) {
  const base = "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium";
  const att = c.attempts > 0 ? <span className="ml-1 text-[11px] font-normal opacity-80">{c.attempts} urinish</span> : null;
  if (c.state === "ontime") return <span className={`${base} bg-ok-soft text-ok-text`}><Icon name="check" size={13} />Muddatida{att}</span>;
  if (c.state === "late") return <span className={`${base} bg-warn-soft text-warn-text`}><Icon name="check" size={13} />Kech{att}</span>;
  if (c.state === "partial") return <span className={`${base} bg-info-soft text-info-text`}>{c.done}/{c.total}{att}</span>;
  return <span className="text-muted" aria-label="Boshlamagan">—</span>;
}

function Table({ gid }) {
  const [t, setT] = useState(null);
  useEffect(() => { api(`/teacher/groups/${gid}/table`).then(setT); }, [gid]);
  if (!t) return <p className="text-muted">Yuklanmoqda…</p>;
  if (!t.assignments.length) return <div className="card text-center text-muted">Hali vazifa yo'q. «Vazifalar» bo'limida birinchisini bering.</div>;
  if (!t.students.length) return <div className="card text-center text-muted">Guruhda o'quvchi yo'q. «Havola» bo'limidan taklif yuboring.</div>;
  return (
    <div className="card overflow-x-auto !p-0">
      <table className="w-full min-w-max text-sm">
        <thead><tr className="text-left text-xs text-muted">
          <th className="sticky left-0 z-10 bg-surface px-3 py-2.5 font-semibold">O'quvchi</th>
          {t.assignments.map((a) => <th key={a.id} className="px-3 py-2.5 font-semibold"><span className="block max-w-40 truncate text-ink" title={a.title}>{a.title}</span><span className="font-normal">{a.dueAt ? `muddat: ${fmt(a.dueAt)}` : "muddatsiz"}</span></th>)}
        </tr></thead>
        <tbody>{t.students.map((s) => (
          <tr key={s.id} className="border-t border-line">
            <td className="sticky left-0 z-10 bg-surface px-3 py-2"><Link to={`/guruhlar/${gid}/oquvchi/${s.username}`} className="flex items-center gap-2 font-medium hover:underline"><Avatar user={s} size={28} />{s.name}</Link></td>
            {t.assignments.map((a) => <td key={a.id} className="px-3 py-2"><Cell c={t.cells[s.id][a.id]} /></td>)}
          </tr>))}</tbody>
      </table>
    </div>);
}

function Members({ gid, data, reload }) {
  const [pw, setPw] = useState(null);
  async function temp(m) { if (confirm(`${m.name} uchun vaqtincha parol yaratilsinmi? Eski parol ishlamay qoladi.`)) setPw({ name: m.name, ...(await api(`/teacher/groups/${gid}/students/${m.username}/temp-password`, { method: "POST", body: {} })) }); }
  async function remove(m) { if (confirm(`${m.name} guruhdan chiqarilsinmi? Uning progressi saqlanadi.`)) { await api(`/teacher/groups/${gid}/members/${m.username}`, { method: "DELETE" }); reload(); } }
  return (
    <div>
      {pw && <div role="status" className="mb-3 rounded-xl border border-ok-text/40 bg-ok-soft p-4 text-sm text-ok-text"><p><b>{pw.name}</b> uchun vaqtincha parol (faqat hozir ko'rinadi):</p><p className="my-1 font-mono text-xl font-bold tracking-wider">{pw.password}</p><p>Login: <b className="font-mono">{pw.username.toUpperCase()}</b>. O'quvchi kirgach parolni almashtirsin.</p><button className="btn btn-quiet btn-sm mt-2" onClick={() => setPw(null)}>Yopish</button></div>}
      {data.members.length === 0 ? <div className="card text-center text-muted">Hali hech kim qo'shilmagan.</div> : (
        <ul className="flex flex-col gap-2">{data.members.map((m) => (
          <li key={m.id} className="card flex flex-wrap items-center gap-3 !p-3">
            <Avatar user={m} size={36} />
            <Link to={`/guruhlar/${gid}/oquvchi/${m.username}`} className="min-w-0 flex-1"><span className="block truncate font-medium hover:underline">{m.name}</span><span className="text-xs text-muted">{m.title} · oxirgi faollik: {ago(m.lastActive)}</span></Link>
            <button className="btn btn-ghost btn-sm" onClick={() => temp(m)}>Vaqtincha parol</button>
            <button className="btn btn-quiet btn-sm text-bad-text" onClick={() => remove(m)}>Chiqarish</button>
          </li>))}</ul>)}
    </div>);
}

function Assignments({ gid, data, reload }) {
  const [adding, setAdding] = useState(false);
  async function del(a) { if (confirm(`«${a.title}» vazifasi o'chirilsinmi?`)) { await api(`/teacher/groups/${gid}/assignments/${a.id}`, { method: "DELETE" }); reload(); } }
  const label = (i) => (i.kind === "problem" ? `Masala: ${i.title}` : i.kind === "step" ? `Qadam: ${i.title}` : `Kartochkalar: ${i.title}`);
  return (
    <div className="flex flex-col gap-3">
      {adding ? <AssignmentForm gid={gid} onDone={() => { setAdding(false); reload(); }} onCancel={() => setAdding(false)} /> : <button className="btn btn-primary self-start" onClick={() => setAdding(true)}><Icon name="send" size={15} />Yangi vazifa</button>}
      {data.assignments.length === 0 && !adding && <div className="card text-center text-muted">Hali vazifa yo'q.</div>}
      <ul className="flex flex-col gap-2">{data.assignments.map((a) => (
        <li key={a.id} className="card !p-4">
          <div className="flex flex-wrap items-start gap-2"><div className="min-w-0 flex-1"><h2 className="!text-base">{a.title}</h2><p className="text-sm text-muted">{a.dueAt ? `Muddat: ${fmt(a.dueAt)}` : "Muddatsiz"}</p></div><button className="btn btn-quiet btn-sm text-bad-text" onClick={() => del(a)}>O'chirish</button></div>
          {a.note && <p className="mt-1 text-sm">{a.note}</p>}
          <p className="mt-2 flex flex-wrap gap-1.5">{a.items.map((i) => <span key={i.id} className="badge bg-sunken text-muted">{label(i)}</span>)}</p>
        </li>))}</ul>
    </div>);
}

function Attention({ gid }) {
  const [d, setD] = useState(null);
  useEffect(() => { api(`/teacher/groups/${gid}/attention`).then(setD); }, [gid]);
  if (!d) return <p className="text-muted">Yuklanmoqda…</p>;
  const Section = ({ title, hint, empty, children, n }) => (<section className="card !p-4"><h2 className="!text-base">{title} <span className="text-sm font-normal text-muted">({n})</span></h2><p className="mb-2 text-sm text-muted">{hint}</p>{n === 0 ? <p className="text-sm text-ok-text">{empty}</p> : <ul className="flex flex-col gap-1.5 text-sm">{children}</ul>}</section>);
  return (
    <div className="flex flex-col gap-3">
      <Section title="Bir masalada qotib qolganlar" hint="Bitta masalaga 5 marta urinib, yecha olmaganlar." empty="Hozircha hech kim yo'q." n={d.stuck.length}>{d.stuck.map((s, i) => <li key={i} className="flex flex-wrap gap-x-2"><Link className="font-medium hover:underline" to={`/guruhlar/${gid}/oquvchi/${s.username}`}>{s.name}</Link><span className="text-muted">— {s.title}, {s.attempts} urinish</span></li>)}</Section>
      <Section title="Faol bo'lmaganlar" hint="5 kundan beri hech narsa qilmaganlar." empty="Hamma faol." n={d.inactive.length}>{d.inactive.map((s, i) => <li key={i} className="flex flex-wrap gap-x-2"><Link className="font-medium hover:underline" to={`/guruhlar/${gid}/oquvchi/${s.username}`}>{s.name}</Link><span className="text-muted">— {s.never ? "qo'shilgandan beri hech narsa qilmagan" : `${s.days} kun`}</span></li>)}</Section>
      <Section title="O'xshash kod" hint="Medium va Hard masalada kodi bir xil (izoh va bo'shliqsiz). Ball avtomatik olinmaydi, qaror sizniki." empty="O'xshash kod topilmadi." n={d.similar.length}>{d.similar.map((s, i) => <li key={i}><b>{s.title}:</b> <span className="text-muted">{s.names.join(", ")}</span></li>)}</Section>
    </div>);
}

function Share({ group, reload }) {
  const [big, setBig] = useState(false);
  const [copied, setCopied] = useState(false);
  const link = `${location.origin}/g/${group.joinCode}`;
  const patch = async (body) => { await api(`/teacher/groups/${group.id}`, { method: "PATCH", body }); reload(); };
  const Code = ({ size }) => (<><p className="text-sm text-muted">Qo'shilish kodi</p><p className={`font-mono font-bold tracking-[0.25em] ${size}`}>{group.joinCode}</p><p className="mt-1 break-all text-muted">{link}</p></>);
  return (
    <div className="flex flex-col gap-3">
      <div className="card flex flex-col items-center gap-4 !p-5 text-center sm:flex-row sm:text-left"><QrCode value={link} size={168} label="Guruhga qo'shilish" /><div className="min-w-0 flex-1 sm:text-center"><Code size="text-4xl" />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Icon name={copied ? "check" : "send"} size={14} />{copied ? "Nusxalandi" : "Havolani nusxalash"}</button>
          <button className="btn btn-primary btn-sm" onClick={() => setBig(true)}>Proyektorga chiqarish</button>
        </div>
        <p className={`mt-3 text-sm ${group.isOpen ? "text-ok-text" : "text-warn-text"}`}>{group.isOpen ? "Havola ochiq: yangi o'quvchilar qo'shila oladi." : "Havola yopiq: hech kim qo'shila olmaydi."}</p>
      </div></div>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-ghost btn-sm" onClick={() => patch({ isOpen: !group.isOpen })}>{group.isOpen ? "Havolani yopish" : "Havolani ochish"}</button>
        <button className="btn btn-ghost btn-sm" onClick={() => confirm("Eski havola ishlamay qoladi. Yangilansinmi?") && patch({ rotate: true })}>Havolani yangilash</button>
        <button className="btn btn-danger btn-sm" onClick={() => confirm("Guruh arxivlansinmi?") && patch({ archive: true }).then(() => (location.href = "/guruhlar"))}>Guruhni arxivlash</button>
      </div>
      {big && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-canvas p-6 text-center" role="dialog" aria-label="Qo'shilish kodi">
          <button className="btn btn-ghost absolute top-4 right-4" onClick={() => setBig(false)}><Icon name="x" size={16} />Yopish</button>
          <div className="flex max-w-full flex-col items-center gap-6 lg:flex-row lg:gap-12"><QrCode value={link} size={Math.min(520, Math.round(Math.min(innerWidth, innerHeight) * 0.6))} label="Guruhga qo'shilish" /><div><p className="mb-2 text-2xl font-semibold">{group.name}</p><Code size="text-[clamp(2.25rem,6vw,6rem)] !tracking-[0.12em]" /><p className="mt-3 text-lg text-muted">Telefon kamerasi bilan skanerlang yoki kodni kiriting</p></div></div>
        </div>)}
    </div>);
}

export default function Group() {
  const { id } = useParams();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const tab = sp.get("tab") || "jadval";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => api(`/teacher/groups/${id}`).then(setData).catch((e) => setError(e.message)), [id]);
  useEffect(() => { reload(); }, [reload]);
  if (error) return <div className="card mx-auto mt-8 max-w-md text-center"><p className="mb-3">{error === "Topilmadi" ? "Guruh topilmadi" : error}</p><Link to="/guruhlar" className="btn btn-primary">Guruhlar</Link></div>;
  if (!data) return <p className="text-muted">Yuklanmoqda…</p>;
  const g = data.group;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link to="/guruhlar" className="btn btn-quiet btn-sm !-ml-2"><Icon name="arrowLeft" size={16} />Guruhlar</Link>
        <Link to="/jonli" className="btn btn-ghost btn-sm ml-auto"><Icon name="trophy" size={15} />Sinf quizi</Link>
      </div>
      <div className="mb-4"><h1>{g.name}</h1><p className="text-muted">{data.members.length} o'quvchi · {data.assignments.length} vazifa{g.language ? ` · ${g.language === "python" ? "Python" : "JavaScript"}` : ""}</p></div>
      <div className="seg mb-4 max-w-full overflow-x-auto" role="tablist">{TABS.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k })}>{t}</button>)}</div>
      {tab === "jadval" && <Table gid={id} />}
      {tab === "oquvchilar" && <Members gid={id} data={data} reload={reload} />}
      {tab === "vazifalar" && <Assignments gid={id} data={data} reload={reload} />}
      {tab === "diqqat" && <Attention gid={id} />}
      {tab === "havola" && <Share group={g} reload={reload} />}
      {void nav}
    </div>
  );
}
