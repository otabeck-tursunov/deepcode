import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../lib/api.js";
import { createRunner } from "../../lib/runner.js";
import CodeEditor from "../../components/CodeEditor.jsx";
import Avatar from "../../components/Avatar.jsx";
import { fmtDate } from "../../lib/format.js";
import Icon from "../../components/Icons.jsx";

const STATUS = { accepted: ["Qabul", "bg-ok-soft text-ok-text"], wrong_answer: ["Noto'g'ri", "bg-bad-soft text-bad-text"], runtime_error: ["Xato", "bg-bad-soft text-bad-text"], time_limit: ["Vaqt", "bg-warn-soft text-warn-text"], memory_limit: ["Xotira", "bg-warn-soft text-warn-text"], pending: ["Kutilmoqda", "bg-sunken text-muted"] };
const when = fmtDate;

// O'quvchi kodini ochib ishga tushirish: brauzerdagi cheklangan worker'da (tarmoqsiz), kutilgan javoblar ko'rsatilmaydi
function CodeView({ gid, username, sub }) {
  const [data, setData] = useState(null);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const runner = useRef(null);
  useEffect(() => { setData(null); setRes(null); api(`/teacher/groups/${gid}/students/${username}/submissions/${sub.id}`).then((d) => setData(d.submission)); return () => { runner.current?.dispose(); runner.current = null; }; }, [gid, username, sub.id]);
  if (!data) return <p className="p-3 text-sm text-muted">Yuklanmoqda…</p>;

  async function run() {
    setBusy(true); setRes(null);
    try {
      const p = await api(`/problems/${data.problem}`);
      runner.current ||= createRunner(data.language);
      setRes(await runner.current.run({ code: data.code, fn: data.fn, tests: p.tests.filter((t) => t.sample), timeLimitMs: p.timeLimitMs }));
    } catch (e) { setRes({ status: "runtime_error", results: [{ error: e.message }] }); }
    setBusy(false);
  }
  return (
    <div className="border-t border-line p-3">
      <div className="h-56"><CodeEditor key={sub.id} value={data.code} language={data.language} onChange={() => {}} minHeight={80} /></div>
      <div className="mt-2 flex flex-wrap items-center gap-2"><button className="btn btn-ghost btn-sm" disabled={busy} onClick={run}><Icon name="play" size={14} />{busy ? "Ishlamoqda…" : "Namunalar bilan ishga tushirish"}</button>
        <span className="text-xs text-muted">Kod xavfsiz muhitda, tarmoqsiz ishlaydi. O'zgartirishlar saqlanmaydi.</span></div>
      {res && <p className="mt-2 text-sm" aria-live="polite"><span className={`badge ${STATUS[res.status]?.[1]}`}>{STATUS[res.status]?.[0] ?? res.status}</span> {res.results.filter((r) => r.passed).length}/{res.results.length} namuna testdan o'tdi{res.results.find((r) => r.error) ? ` · ${res.results.find((r) => r.error).error}` : ""}</p>}
    </div>);
}

export default function Student() {
  const { id, username } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  useEffect(() => { api(`/teacher/groups/${id}/students/${username}`).then(setD).catch((e) => setError(e.message)); }, [id, username]);
  if (error) return <div className="card mx-auto mt-8 max-w-md text-center"><p className="mb-3">O'quvchi topilmadi</p><Link to={`/guruhlar/${id}`} className="btn btn-primary">Guruhga qaytish</Link></div>;
  if (!d) return <p className="text-muted">Yuklanmoqda…</p>;
  const u = d.user;
  return (
    <div className="flex flex-col gap-5">
      <Link to={`/guruhlar/${id}?tab=oquvchilar`} className="btn btn-quiet btn-sm self-start !-ml-2"><Icon name="arrowLeft" size={16} />Guruh</Link>
      <header className="flex items-center gap-4"><Avatar user={u} size={64} /><div className="min-w-0"><h1 className="truncate">{u.name}</h1><p className="flex flex-wrap items-center gap-2 text-sm text-muted"><span className="badge bg-brand-soft text-brand-text">{u.title}</span><span className="font-mono text-xs">{u.username.toUpperCase()}</span><span>{u.totalPoints} ball · {d.solved} masala yechgan</span></p>{u.bio && <p className="mt-1 text-sm">{u.bio}</p>}</div></header>

      <section className="card"><h2 className="mb-3">O'quv yo'li ({d.language === "python" ? "Python" : "JavaScript"})</h2>
        <ul className="grid gap-3 md:grid-cols-2">{d.steps.map((s) => (
          <li key={s.id} className="rounded-lg border border-line p-3 text-sm"><p className="mb-1 flex items-center gap-2 font-semibold">{s.completed && <Icon name="checkCircle" size={16} className="text-ok-text" />}{s.title}</p>
            <p className="text-muted">Dars: {s.lessonDone ? "o'qilgan" : "yo'q"} · kartochka {s.cards.seen}/{s.cards.total} · masala {s.problems.solved}/{s.problems.total} · test {s.test.score != null ? `${s.test.score}%` : "—"}</p></li>))}</ul></section>

      <section className="card !p-0 overflow-hidden"><h2 className="px-5 pt-4 pb-2">Yuborilgan yechimlar</h2>
        {d.submissions.length === 0 ? <p className="px-5 pb-4 text-muted">Hali yechim yubormagan.</p> : (
          <ul>{d.submissions.map((s) => (
            <li key={s.id} className="border-t border-line">
              <button className="flex w-full flex-wrap items-center gap-2 px-5 py-2.5 text-left text-sm hover:bg-sunken" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}>
                <span className="min-w-0 flex-1 truncate font-medium">{s.title}</span><span className="badge bg-sunken text-muted">{s.language === "python" ? "Python" : "JS"}</span>
                <span className={`badge ${STATUS[s.status === "pending" ? s.browserStatus || "pending" : s.status]?.[1] ?? ""}`}>{STATUS[s.status === "pending" ? s.browserStatus || "pending" : s.status]?.[0] ?? s.status}</span><span className="text-xs text-muted">{when(s.createdAt)}</span>
              </button>
              {open === s.id && <CodeView gid={id} username={username} sub={s} />}
            </li>))}</ul>)}</section>
    </div>);
}
