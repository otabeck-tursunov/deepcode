import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import Icon from "../components/Icons.jsx";

const Part = ({ done, icon, title, meta, to, disabled }) => {
  const body = (<>
    <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${done ? "bg-ok-soft text-ok-text" : "bg-sunken text-muted"}`}><Icon name={done ? "check" : icon} size={17} /></span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{title}</span><span className="block truncate text-xs text-muted">{meta}</span></span>
    {!disabled && <Icon name="chevronRight" size={16} className="text-muted" />}
  </>);
  return disabled ? <div className="flex items-center gap-3 rounded-lg border border-line p-2.5 opacity-60">{body}</div>
    : <Link to={to} className="flex items-center gap-3 rounded-lg border border-line p-2.5 transition-colors hover:border-brand hover:bg-brand-soft">{body}</Link>;
};

export default function Path() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const language = sp.get("til") || user.language || "python";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { setData(null); api(`/path?til=${language}`).then(setData).catch((e) => setError(e.message)); }, [language]);
  if (error) return <p role="alert" className="text-bad-text">{error}</p>;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h1>O'quv yo'li</h1><p className="text-muted">Har qadam: dars → takrorlash → masalalar → qadam testi.</p></div>
        <div className="seg" role="group" aria-label="Til">
          {[["python", "Python"], ["javascript", "JavaScript"]].map(([l, t]) => <button key={l} aria-pressed={language === l} onClick={() => setSp({ til: l })}>{t}</button>)}
        </div>
      </div>
      {!data ? <p className="text-muted">Yuklanmoqda…</p> : (
        <ol className="flex flex-col gap-4">
          {data.steps.map((s, i) => (
            <li key={s.id} className={`card !p-4 ${s.current ? "!border-brand ring-1 ring-brand/30" : ""}`}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`grid size-7 place-items-center rounded-full text-xs font-bold ${s.completed ? "bg-ok-soft text-ok-text" : "bg-sunken text-muted"}`}>{s.completed ? <Icon name="check" size={14} /> : i + 1}</span>
                <h2 className="!text-base">{s.title}</h2>
                <span className="text-sm text-muted">{s.about}</span>
                {s.current && <span className="badge ml-auto bg-brand-soft text-brand-text">Hozirgi qadam</span>}
                {s.completed && <span className="badge ml-auto bg-ok-soft text-ok-text">Tugatildi</span>}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Part done={s.lessonDone} icon="bulb" title="Dars" meta={s.lessonDone ? "O'qildi" : "300–500 so'z, kod namunalari bilan"} to={`/dars/${s.id}?til=${language}`} disabled={!s.hasLesson} />
                <Part done={s.cards.total > 0 && s.cards.seen >= s.cards.total} icon="repeat" title="Takrorlash kartochkalari" meta={`${s.cards.seen} / ${s.cards.total} ko'rildi`} to="/takrorlash" />
                <Part done={s.problems.solved >= s.problems.total} icon="code" title="Masalalar" meta={`Easy va Medium: ${s.problems.solved} / ${s.problems.total}`} to={`/masalalar?qadam=${s.id}&til=${language}`} />
                <Part done={s.test.passed} icon="trophy" title="Qadam testi" meta={s.test.score != null ? `Eng yaxshi natija: ${s.test.score}% (70% kerak)` : `${s.test.questions} savol, 70% kerak`} to={`/test/${s.id}?til=${language}`} disabled={!s.test.questions} />
              </div>
              <p className="mt-2.5 text-xs text-muted">Qadamlar qulflanmagan: istalganini ochishingiz mumkin. <Link className="underline" to={`/quiz/mashq?qadam=${s.id}&til=${language}`}>Mashq quizi</Link></p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
