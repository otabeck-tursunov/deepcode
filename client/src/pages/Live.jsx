import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { getSocket, ask } from "../lib/socket.js";
import Icon from "../components/Icons.jsx";

const LANG = { python: "Python", javascript: "JavaScript" };

export default function Live() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [groups, setGroups] = useState([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [groupId, setGroupId] = useState("");
  const isTeacher = ["teacher", "admin"].includes(user.role);

  useEffect(() => {
    api("/live/quizzes").then((d) => setQuizzes([...d.quizzes].sort((a, b) => (b.language === user.language) - (a.language === user.language)))).catch((e) => setError(e.message));
    api("/live/groups").then((d) => { setGroups(d.groups); if (d.groups[0]) setGroupId(String(d.groups[0].id)); }).catch(() => {});
    const s = getSocket(); if (!s.connected) s.connect();
  }, [user.language]);

  async function create(quizSlug, mode) {
    setBusy(true); setError("");
    const r = await ask("room:create", { quizSlug, mode, groupId: mode === "class" ? Number(groupId) : undefined });
    if (r.code) return nav(`/xona/${r.code}`);
    setError(r.error || "Xona ochilmadi"); setBusy(false);
  }
  const join = (e) => { e.preventDefault(); if (code.trim()) nav(`/xona/${code.trim().toUpperCase()}`); };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5"><h1>Jonli quiz</h1><p className="text-muted">Do'stlar bilan duel yoki ustoz ochgan sinf quizi. Tezroq va aniqroq javob ko'proq ball beradi.</p></div>
      {error && <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad-text"><Icon name="alert" size={16} className="mt-0.5" />{error}</p>}

      <form onSubmit={join} className="card mb-5 flex flex-wrap items-end gap-3 !p-4">
        <label className="label flex-1 !min-w-40">Xona kodi bor<input className="input !font-mono tracking-widest uppercase" value={code} onChange={(e) => setCode(e.target.value)} maxLength={8} placeholder="K7M2QX" autoComplete="off" /></label>
        <button className="btn btn-primary">Qo'shilish<Icon name="arrowRight" size={16} /></button>
      </form>

      {isTeacher && (
        <div className="card mb-5 !p-4">
          <h2 className="mb-1 !text-base">Sinf quizi (ustoz uchun)</h2>
          <p className="mb-3 text-sm text-muted">Ekranni proyektorga chiqaring: o'quvchilar kod bilan kiradi. Ball faqat guruh reytingiga tushadi.</p>
          {groups.length === 0 ? <p className="text-sm text-muted">Avval guruh oching.</p> : (
            <label className="label max-w-xs">Guruh<select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>)}
        </div>)}

      <h2 className="mb-2 !text-base">Quizni tanlang</h2>
      <ul className="flex flex-col gap-2">
        {quizzes.map((q) => (
          <li key={q.slug} className="card flex flex-wrap items-center gap-3 !p-3.5">
            <div className="min-w-0 flex-1"><p className="font-medium">{q.title}</p><p className="text-sm text-muted">{q.count} savol · {LANG[q.language]}</p></div>
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => create(q.slug, "duel")}><Icon name="users" size={15} />Duel ochish</button>
            {isTeacher && groups.length > 0 && <button className="btn btn-ghost btn-sm" disabled={busy || !groupId} onClick={() => create(q.slug, "class")}>Sinf quizi</button>}
          </li>))}
      </ul>
      <p className="mt-4 text-sm text-muted">Duelda 2–4 kishi o'ynaydi. Ball berilmaydi, faqat g'alabalar soni hisoblanadi. <Link to="/bugun" className="underline">Bugun sahifasiga</Link></p>
    </div>
  );
}
