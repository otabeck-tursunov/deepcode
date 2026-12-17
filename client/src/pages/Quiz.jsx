import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { Inline } from "../components/Markdown.jsx";
import Icon from "../components/Icons.jsx";

const LANG = { python: "Python", javascript: "JavaScript" };
const LETTERS = ["A", "B", "C", "D", "E", "F"];

function Question({ q, index, total, chosen, onChoose, feedback, locked }) {
  return (
    <section className="card">
      <div className="mb-3 flex items-center gap-2"><span className="badge bg-sunken text-muted">Savol {index + 1} / {total}</span><span className="badge bg-sunken text-muted">{LANG[q.language]}</span></div>
      <h2 className="mb-3 !text-lg"><Inline text={q.prompt} /></h2>
      {q.code && <pre className="pre mb-4">{q.code}</pre>}
      <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Variantlar">
        {q.options.map((o, i) => {
          const isRight = feedback && feedback.correctIndex === i;
          const isWrong = feedback && chosen === i && !feedback.correct;
          const cls = isRight ? "border-ok-text bg-ok-soft" : isWrong ? "border-bad-text bg-bad-soft" : chosen === i ? "border-brand bg-brand-soft" : "border-line-strong hover:bg-sunken";
          return (
            <li key={i}>
              <button role="radio" aria-checked={chosen === i} disabled={locked} onClick={() => onChoose(i)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${cls}`}>
                <span className="grid size-6 shrink-0 place-items-center rounded-full border border-current text-xs font-semibold opacity-80">{LETTERS[i]}</span>
                <span className="flex-1 font-mono text-[14.5px]">{o}</span>
                {isRight && <Icon name="check" className="text-ok-text" label="To'g'ri" />}
                {isWrong && <Icon name="x" className="text-bad-text" label="Noto'g'ri" />}
              </button>
            </li>);
        })}
      </ul>
      {feedback && <p className={`mt-3 rounded-lg px-3 py-2 text-sm ${feedback.correct ? "bg-ok-soft text-ok-text" : "bg-bad-soft text-bad-text"}`}><b>{feedback.correct ? "To'g'ri. " : "Noto'g'ri. "}</b><Inline text={feedback.explanation || ""} />{!feedback.correct && " Bu savol takrorlash kartochkasiga qo'shildi."}</p>}
    </section>
  );
}

// mode: daily (har javob serverda baholanadi) | practice | test (hammasi oxirida baholanadi)
export default function Quiz({ mode }) {
  const { user } = useAuth();
  const { step } = useParams();
  const [sp] = useSearchParams();
  const loc = useLocation();
  const language = sp.get("til") || user.language || "python";
  const qadam = sp.get("qadam") || "";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [choices, setChoices] = useState({});
  const [feedback, setFeedback] = useState({}); // daily: savol id -> {correct, correctIndex, explanation}
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setData(null); setResult(null); setIdx(0); setChoices({}); setFeedback({}); setError("");
    const url = mode === "daily" ? "/quiz/daily" : mode === "test" ? `/steps/${step}/test?til=${language}` : `/quiz/practice?til=${language}${qadam ? `&qadam=${qadam}` : ""}`;
    api(url).then((d) => {
      setData(d);
      if (mode === "daily") {
        const fb = Object.fromEntries(d.answered.map((a) => [a.questionId, a]));
        setFeedback(fb);
        setChoices(Object.fromEntries(d.answered.map((a) => [a.questionId, a.choice])));
        const first = d.questions.findIndex((q) => !fb[q.id]);
        setIdx(first === -1 ? d.questions.length : first);
      }
    }).catch((e) => setError(e.message));
  }, [mode, step, language, qadam, loc.key]);

  const questions = data?.questions || [];
  const q = questions[idx];
  const fb = q && feedback[q.id];
  const title = mode === "daily" ? "Kunlik quiz" : mode === "test" ? "Qadam testi" : "Mashq quizi";

  async function confirmDaily() {
    setBusy(true);
    try {
      const r = await api("/quiz/daily/answer", { method: "POST", body: { questionId: q.id, choice: choices[q.id] ?? null } });
      setFeedback((f) => ({ ...f, [q.id]: r }));
    } catch (e) { setError(e.message); }
    setBusy(false);
  }
  async function finishBatch() {
    setBusy(true);
    const answers = questions.map((x) => ({ id: x.id, choice: choices[x.id] ?? null }));
    try { setResult(await api(mode === "test" ? `/steps/${step}/test` : "/quiz/practice", { method: "POST", body: { til: language, answers } })); }
    catch (e) { setError(e.message); }
    setBusy(false);
  }

  const back = useMemo(() => mode === "test" ? `/yol?til=${language}` : "/bugun", [mode, language]);
  if (error && !data) return <p role="alert" className="text-bad-text">{error}</p>;
  if (!data) return <p className="text-muted">Yuklanmoqda…</p>;

  const header = (
    <div className="mb-4 flex items-center gap-2">
      <Link to={back} className="btn btn-quiet btn-sm !-ml-2"><Icon name="arrowLeft" size={16} />Orqaga</Link>
      <h1 className="!text-xl">{title}</h1>
      <div className="ml-auto flex-1 sm:max-w-40"><div className="h-1.5 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(Math.min(idx, questions.length) / Math.max(1, questions.length)) * 100}%` }} /></div></div>
    </div>);

  // Natija oynasi
  if (mode === "daily" && idx >= questions.length) {
    const ok = Object.values(feedback).filter((f) => f.correct).length;
    return (<div className="mx-auto max-w-xl">{header}
      <div className="card text-center"><span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-ok-soft text-ok-text"><Icon name="trophy" size={24} /></span>
        <h2 className="mb-1">Bugungi quiz tugadi</h2><p className="text-muted">{ok} / {questions.length} to'g'ri javob. Har to'g'ri javob uchun 1 ball (umumiy reytingga).</p>
        <p className="mt-1 text-sm text-muted">Yangi quiz ertaga ochiladi.</p>
        <Link to="/bugun" className="btn btn-primary mt-4">Bugun sahifasiga</Link></div></div>);
  }
  if (result) {
    const byId = Object.fromEntries(result.results.map((r) => [r.id, r]));
    return (<div className="mx-auto max-w-xl">{header}
      <div className="card mb-4 text-center">
        <p className="text-4xl font-bold tabular-nums">{result.percent}%</p>
        <p className="text-muted">{result.correctCount} / {result.total} to'g'ri</p>
        {mode === "test" && <p className={`mt-2 font-medium ${result.passed ? "text-ok-text" : "text-warn-text"}`}>{result.passed ? "Test topshirildi!" : `Topshirish uchun ${result.passPercent}% kerak. Qayta urinib ko'ring.`}</p>}
        {result.total - result.correctCount > 0 && <p className="mt-1 text-sm text-muted">Xato savollar takrorlash kartochkasiga qo'shildi.</p>}
      </div>
      <div className="flex flex-col gap-3">{questions.map((x, i) => <Question key={x.id} q={x} index={i} total={questions.length} chosen={choices[x.id]} locked feedback={byId[x.id]} />)}</div>
      <div className="mt-4 flex gap-2"><Link to={back} className="btn btn-primary">Davom etish</Link><button className="btn btn-ghost" onClick={() => location.reload()}>Qayta urinish</button></div></div>);
  }

  const last = idx === questions.length - 1;
  return (
    <div className="mx-auto max-w-xl">
      {header}
      <Question q={q} index={idx} total={questions.length} chosen={choices[q.id]} locked={mode === "daily" && !!fb} feedback={mode === "daily" ? fb : null}
        onChoose={(i) => setChoices((c) => ({ ...c, [q.id]: i }))} />
      {error && <p role="alert" className="mt-2 text-sm text-bad-text">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        {mode === "daily" ? (fb
          ? <button className="btn btn-primary" onClick={() => setIdx(idx + 1)}>{last ? "Natijani ko'rish" : "Keyingi"}<Icon name="arrowRight" size={16} /></button>
          : <button className="btn btn-primary" disabled={busy || choices[q.id] == null} onClick={confirmDaily}>Javobni tekshirish</button>)
          : <>
            {idx > 0 && <button className="btn btn-ghost" onClick={() => setIdx(idx - 1)}>Oldingi</button>}
            {last ? <button className="btn btn-primary" disabled={busy} onClick={finishBatch}>Yakunlash</button>
              : <button className="btn btn-primary" onClick={() => setIdx(idx + 1)}>Keyingi<Icon name="arrowRight" size={16} /></button>}
          </>}
      </div>
    </div>
  );
}
