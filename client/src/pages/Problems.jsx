import { Fragment, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import Icon, { DiffBadge } from "../components/Icons.jsx";

const Status = ({ p }) => p.solved
  ? <Icon name="checkCircle" size={20} className="text-ok-text" label="Yechilgan" />
  : p.locked ? <Icon name="lock" size={18} className="text-muted" label="Ro'yxatdan o'tish kerak" />
  : <Icon name="circle" size={20} className="text-line-strong" label="Yechilmagan" />;

function Select({ value, onChange, label, options }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select className="input !min-h-10 !w-auto cursor-pointer appearance-none !pr-9 text-sm font-medium" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{label}: hammasi</option>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
      <Icon name="chevronDown" size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
    </label>
  );
}

export default function Problems() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/problems?" + sp.toString()).then(setData).catch((e) => setError(e.message)); }, [sp, user]);

  const selTags = (sp.get("teg") || "").split(",").filter(Boolean);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  const toggleTag = (id) => set("teg", (selTags.includes(id) ? selTags.filter((t) => t !== id) : [...selTags, id]).join(","));
  const hasFilter = [...sp.keys()].length > 0;

  if (error) return <p role="alert" className="text-bad-text">{error}</p>;
  if (!data) return <p className="text-muted">Yuklanmoqda…</p>;
  const stepTitle = Object.fromEntries(data.steps.map((s) => [s.id, s.title]));
  const stepStat = (id) => { const l = data.problems.filter((p) => p.step === id); return `${l.filter((p) => p.solved).length}/${l.length}`; };

  let lastStep = null;
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div><h1>Masalalar</h1><p className="text-muted">Qadam bo'yicha, osondan qiyinga.</p></div>
        {user && <p className="text-sm text-muted">Yechilgan: <b className="text-ink">{data.problems.filter((p) => p.solved).length}</b> / {data.problems.length}</p>}
      </div>

      <div className="card mb-5 flex flex-col gap-3 !p-4">
        <div className="flex flex-wrap gap-2">
          <Select label="Qadam" value={sp.get("qadam") || ""} onChange={(v) => set("qadam", v)} options={data.steps.map((s) => [s.id, s.title])} />
          <Select label="Qiyinlik" value={sp.get("qiyinlik") || ""} onChange={(v) => set("qiyinlik", v)} options={[["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]]} />
          {user && <Select label="Holat" value={sp.get("holat") || ""} onChange={(v) => set("holat", v)} options={[["yechilgan", "Yechilgan"], ["yechilmagan", "Yechilmagan"], ["urinilgan", "Urinilgan"]]} />}
          <Select label="Til" value={sp.get("til") || ""} onChange={(v) => set("til", v)} options={[["python", "Python"], ["javascript", "JavaScript"]]} />
          {hasFilter && <button className="btn btn-quiet btn-sm self-center" onClick={() => setSp({}, { replace: true })}><Icon name="x" size={14} />Tozalash</button>}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Teglar">
          {data.tags.map((t) => (
            <button key={t.id} className="chip" onClick={() => toggleTag(t.id)} aria-pressed={selTags.includes(t.id)}>
              {t.title}<span className="tabular-nums opacity-70">{t.solved}/{t.total}</span>
            </button>
          ))}
        </div>
      </div>

      {data.problems.length === 0 && <div className="card text-center text-muted">Bu filtrga mos masala yo'q.</div>}
      <ul className="flex flex-col gap-2">
        {data.problems.map((p) => {
          const header = p.step !== lastStep && (lastStep = p.step);
          return (
            <Fragment key={p.slug}>
              {header && <li className="mt-5 mb-1 flex items-baseline justify-between first:mt-0"><h2 className="eyebrow !text-[13px]">{stepTitle[p.step]}</h2><span className="text-xs text-muted tabular-nums">{stepStat(p.step)}</span></li>}
              <li>
                <Link to={`/masalalar/${p.slug}`} className="card flex items-center gap-3 !p-3.5 transition-colors hover:border-brand focus-visible:border-brand">
                  <Status p={p} />
                  <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span>
                  <DiffBadge d={p.difficulty} />
                  <Icon name="chevronRight" size={16} className="hidden text-muted sm:block" />
                </Link>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </div>
  );
}
