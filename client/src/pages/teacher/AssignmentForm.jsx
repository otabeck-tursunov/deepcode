import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";
import Icon from "../../components/Icons.jsx";

const KINDS = { problem: "Masala", step: "Butun qadam", deck: "Kartochkalar to'plami" };

export default function AssignmentForm({ gid, onDone, onCancel }) {
  const [catalog, setCatalog] = useState({ problems: [], steps: [] });
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [due, setDue] = useState("");
  const [items, setItems] = useState([]);
  const [kind, setKind] = useState("problem");
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api("/problems").then((d) => setCatalog({ problems: d.problems, steps: d.steps })); }, []);
  useEffect(() => { setRef(""); }, [kind]);

  const nameOf = (i) => (i.kind === "problem" ? catalog.problems.find((p) => p.slug === i.ref)?.title : catalog.steps.find((s) => s.id === i.ref)?.title) || i.ref;
  const add = () => { if (ref && !items.some((i) => i.kind === kind && i.ref === ref)) setItems([...items, { kind, ref }]); setRef(""); };

  async function save(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      await api(`/teacher/groups/${gid}/assignments`, { method: "POST", body: { title, note: note || null, dueAt: due ? new Date(due).toISOString() : null, items } });
      onDone();
    } catch (err) { setError(err.message); setBusy(false); }
  }
  const options = kind === "problem" ? catalog.problems.map((p) => [p.slug, `${p.title} (${p.difficulty})`]) : catalog.steps.map((s) => [s.id, s.title]);

  return (
    <form onSubmit={save} className="card flex flex-col gap-4">
      <h2>Yangi vazifa</h2>
      <label className="label">Nomi<input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required placeholder="Masalan: 1-hafta: sikllar" /></label>
      <label className="label">Izoh (ixtiyoriy)<textarea className="input !min-h-16" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} /></label>
      <label className="label max-w-xs">Muddat (ixtiyoriy)<input type="datetime-local" className="input" value={due} onChange={(e) => setDue(e.target.value)} /></label>
      <fieldset className="flex flex-col gap-2"><legend className="mb-1 text-sm font-medium">Vazifa tarkibi</legend>
        <div className="flex flex-wrap gap-2">
          <select className="input !w-auto" value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Turi">{Object.entries(KINDS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
          <select className="input !w-auto min-w-48 flex-1" value={ref} onChange={(e) => setRef(e.target.value)} aria-label="Tanlang"><option value="">Tanlang…</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          <button type="button" className="btn btn-ghost" onClick={add} disabled={!ref}>Qo'shish</button>
        </div>
        {items.length > 0 && <ul className="flex flex-wrap gap-2">{items.map((i, n) => <li key={n} className="badge !py-1 bg-sunken text-ink">{KINDS[i.kind]}: {nameOf(i)}<button type="button" aria-label="Olib tashlash" className="ml-1 text-muted hover:text-ink" onClick={() => setItems(items.filter((_, k) => k !== n))}><Icon name="x" size={13} /></button></li>)}</ul>}
        <p className="help">«Butun qadam» — dars, kartochkalar, masalalar va test. «Kartochkalar to'plami» — shu qadamning hamma kartochkasi ko'rilgan bo'lishi.</p>
      </fieldset>
      {error && <p role="alert" className="text-sm text-bad-text">{error}</p>}
      <div className="flex gap-2"><button className="btn btn-primary" disabled={busy || !items.length}>Vazifani berish</button><button type="button" className="btn btn-quiet" onClick={onCancel}>Bekor qilish</button></div>
    </form>);
}
