import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api.js";
import Icon from "../../components/Icons.jsx";

export default function Groups() {
  const nav = useNavigate();
  const [groups, setGroups] = useState(null);
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api("/teacher/groups").then((d) => setGroups(d.groups)).catch((e) => setError(e.message)); }, []);

  async function create(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { const d = await api("/teacher/groups", { method: "POST", body: { name, language: language || null } }); nav(`/guruhlar/${d.group.id}`); }
    catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div>
      <div className="mb-5"><h1>Guruhlar</h1><p className="text-muted">O'quvchilar, vazifalar va natijalar bir joyda.</p></div>
      <form onSubmit={create} className="card mb-5 flex flex-wrap items-end gap-3 !p-4">
        <label className="label flex-1 !min-w-48">Yangi guruh nomi<input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required placeholder="Masalan: 9-sinf Python" /></label>
        <label className="label">Til<select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}><option value="">Ikkalasi</option><option value="python">Python</option><option value="javascript">JavaScript</option></select></label>
        <button className="btn btn-primary" disabled={busy}><Icon name="users" size={16} />Guruh ochish</button>
        {error && <p role="alert" className="basis-full text-sm text-bad-text">{error}</p>}
      </form>
      {!groups ? <p className="text-muted">Yuklanmoqda…</p> : groups.length === 0 ? <div className="card text-center text-muted">Hali guruh yo'q. Yuqoridan birinchi guruhni oching.</div> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {groups.map((g) => (
            <li key={g.id}>
              <Link to={`/guruhlar/${g.id}`} className="card flex items-center gap-3 !p-4 transition-colors hover:border-brand">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-text"><Icon name="users" size={20} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{g.name}</span><span className="text-sm text-muted">{g.members} o'quvchi · {g.assignments} vazifa{g.language ? ` · ${g.language === "python" ? "Python" : "JavaScript"}` : ""}</span></span>
                <Icon name="chevronRight" size={16} className="text-muted" />
              </Link>
            </li>))}
        </ul>)}
    </div>
  );
}
