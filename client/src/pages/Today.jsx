import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { fmtDate } from "../lib/format.js";
import Icon from "../components/Icons.jsx";

function Task({ done, icon, title, meta, to, cta }) {
  return (
    <li className={`card flex items-center gap-4 !p-4 ${done ? "opacity-75" : ""}`}>
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${done ? "bg-ok-soft text-ok-text" : "bg-brand-soft text-brand-text"}`}><Icon name={done ? "check" : icon} size={20} /></span>
      <div className="min-w-0 flex-1"><h2 className="!text-base">{title}</h2><p className="truncate text-sm text-muted">{meta}</p></div>
      <Link to={to} className={`btn btn-sm ${done ? "btn-ghost" : "btn-primary"}`}>{done ? "Ko'rish" : cta}</Link>
    </li>);
}


const dueText = (d) => (d ? fmtDate(d) : "muddatsiz");
const STATE = { ontime: ["Bajarildi", "bg-ok-soft text-ok-text"], late: ["Kech bajarildi", "bg-warn-soft text-warn-text"], partial: ["Jarayonda", "bg-info-soft text-info-text"], none: ["Boshlanmagan", "bg-sunken text-muted"] };
const itemLink = (i, lang) => (i.kind === "problem" ? `/masalalar/${i.ref}` : i.kind === "step" ? `/dars/${i.ref}?til=${lang}` : "/takrorlash");
const itemName = (i) => (i.kind === "problem" ? i.title : i.kind === "step" ? `Qadam: ${i.title}` : `Kartochkalar: ${i.title}`);

function Assignments({ list, lang }) {
  if (!list?.length) return null;
  return (
    <section className="mb-5" aria-label="Ustoz vazifalari">
      <h2 className="eyebrow mb-2 !text-[13px]">Ustoz vazifalari</h2>
      <ul className="flex flex-col gap-3">{list.map((a) => (
        <li key={a.id} className="card !p-4">
          <div className="flex flex-wrap items-start gap-2"><div className="min-w-0 flex-1"><h3 className="font-semibold">{a.title}</h3><p className="text-sm text-muted">{a.groupName} · muddat: {dueText(a.dueAt)}</p></div><span className={`badge ${STATE[a.state][1]}`}>{STATE[a.state][0]} · {a.done}/{a.total}</span></div>
          {a.note && <p className="mt-1 text-sm">{a.note}</p>}
          <ul className="mt-2 flex flex-wrap gap-1.5">{a.items.map((i, n) => <li key={n}><Link to={itemLink(i, lang)} className={`badge hover:underline ${i.done ? "bg-ok-soft text-ok-text" : "bg-sunken text-ink"}`}>{i.done && <Icon name="check" size={12} />}{itemName(i)}</Link></li>)}</ul>
        </li>))}</ul>
    </section>);
}

export default function Today() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/today").then(setD).catch((e) => setError(e.message)); }, []);
  if (error) return <p role="alert" className="text-bad-text">{error}</p>;
  if (!d) return <p className="text-muted">Yuklanmoqda…</p>;
  const done = [d.cards.done, d.problem.done, d.quiz.done].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h1>Salom, {user.name.split(" ")[0]}!</h1><p className="text-muted">Bugungi reja: uchta qisqa ish.</p></div>
        <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm shadow-card"><Icon name="flame" size={17} className={d.streak ? "text-warn-text" : "text-muted"} /><b className="tabular-nums">{d.streak}</b><span className="text-muted">kunlik streak</span></div>
      </div>

      <Assignments list={d.assignments} lang={d.language} />

      {d.complete && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-ok-text/40 bg-ok-soft p-4 text-ok-text" role="status">
          <Icon name="checkCircle" size={24} /><div><p className="font-semibold">Bugungi kun to'liq!</p><p className="text-sm opacity-90">Uchala ish bajarildi. Ertaga davom etamiz.</p></div>
        </div>)}

      <ul className="flex flex-col gap-3">
        <Task done={d.cards.done} icon="repeat" title="Takrorlash kartochkalari"
          meta={d.cards.done ? `Bugun ${d.cards.reviewedToday} marta takrorlandi` : `${d.cards.due} takrorlash + ${d.cards.new} yangi`} to="/takrorlash" cta="Boshlash" />
        <Task done={d.problem.done} icon="code" title="Yo'ldagi keyingi masala"
          meta={d.problem.slug ? d.problem.title : "Hamma masala yechilgan"} to={d.problem.slug ? `/masalalar/${d.problem.slug}` : "/masalalar"} cta="Yechish" />
        <Task done={d.quiz.done} icon="trophy" title="Kunlik quiz"
          meta={d.quiz.done ? `${d.quiz.correct} / ${d.quiz.total} to'g'ri` : `${d.quiz.answered} / ${d.quiz.total} javob berildi`} to="/quiz/kunlik" cta={d.quiz.answered ? "Davom etish" : "Boshlash"} />
      </ul>

      <div className="card mt-6 flex flex-wrap items-center gap-3 !p-4">
        <Icon name="users" className="text-brand-text" />
        <div className="min-w-0 flex-1"><h2 className="!text-base">Jonli quiz</h2><p className="text-sm text-muted">Do'sting bilan duel yoki ustoz ochgan sinf quizi</p></div>
        <Link to="/jonli" className="btn btn-ghost btn-sm">Ochish<Icon name="arrowRight" size={15} /></Link>
      </div>
      <div className="card mt-3 flex flex-wrap items-center gap-3 !p-4">
        <Icon name="today" className="text-brand-text" />
        <div className="min-w-0 flex-1"><h2 className="!text-base">O'quv yo'li</h2><p className="text-sm text-muted">{d.currentStep ? `Hozirgi qadam: ${d.currentStep.title}` : "Dars, takrorlash, masala va test"}</p></div>
        <Link to="/yol" className="btn btn-ghost btn-sm">Ochish<Icon name="arrowRight" size={15} /></Link>
      </div>
      <p className="mt-3 text-center text-xs text-muted">{done} / 3 bajarildi</p>
    </div>
  );
}
