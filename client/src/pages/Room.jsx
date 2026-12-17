import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getSocket, ask } from "../lib/socket.js";
import { Inline } from "../components/Markdown.jsx";
import Icon from "../components/Icons.jsx";
import QrCode from "../components/QrCode.jsx";

const LETTERS = ["A", "B", "C", "D", "E", "F"];
const LANG = { python: "Python", javascript: "JavaScript" };

function useCountdown(question, active) {
  const [left, setLeft] = useState(0);
  const base = useRef(null);
  useEffect(() => { base.current = question ? { at: Date.now(), ms: question.remainingMs, limit: question.limitMs } : null; }, [question]);
  useEffect(() => {
    if (!active || !question) return;
    const tick = () => base.current && setLeft(Math.max(0, base.current.ms - (Date.now() - base.current.at)));
    tick(); const id = setInterval(tick, 100); return () => clearInterval(id);
  }, [active, question]);
  return { left, frac: question ? left / question.limitMs : 0 };
}

const Timer = ({ left, frac }) => (
  <div className="flex items-center gap-3" aria-label={`Qolgan vaqt ${Math.ceil(left / 1000)} soniya`}>
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken"><div className={`h-full rounded-full transition-[width] duration-100 ${frac < 0.25 ? "bg-bad-text" : "bg-brand"}`} style={{ width: `${frac * 100}%` }} /></div>
    <span className="w-8 text-right font-mono text-sm tabular-nums">{Math.ceil(left / 1000)}</span>
  </div>);

function Board({ rows, big }) {
  return (
    <ol className={`flex flex-col ${big ? "gap-2" : "gap-1.5"}`}>
      {rows.map((r, i) => (
        <li key={i} className={`flex items-center gap-3 rounded-lg border border-line px-3 ${big ? "py-3 text-xl" : "py-2 text-sm"} ${r.isMe ? "!border-brand bg-brand-soft" : "bg-surface"}`}>
          <span className="w-7 text-center font-bold tabular-nums">{r.place}</span><span className="flex-1 truncate font-medium">{r.name}</span>
          {r.correctCount != null && <span className="text-muted tabular-nums">{r.correctCount} to'g'ri</span>}<span className="font-bold tabular-nums">{r.score}</span>
        </li>))}
    </ol>);
}

export default function Room() {
  const { code } = useParams();
  const nav = useNavigate();
  const [st, setSt] = useState(null);
  const [error, setError] = useState("");
  const [replaced, setReplaced] = useState(false);
  const [progress, setProgress] = useState(null);
  const [picked, setPicked] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const s = getSocket();
    const join = async () => { const r = await ask("room:join", { code }); if (r?.error) setError(r.error); };
    const onState = (d) => { setSt(d); setError(""); setPicked(d.myAnswer ?? null); setReveal(d.reveal ?? null); setProgress(null); };
    const onShow = (q) => { setSt((p) => p && { ...p, status: "question", question: q, answered: false, myAnswer: undefined }); setPicked(null); setReveal(null); setProgress(null); };
    const onReveal = (r) => { setReveal(r); setSt((p) => p && { ...p, status: "reveal", reveal: r }); setPicked(r.myChoice ?? null); };
    const onFinished = (f) => setSt((p) => p && { ...p, status: "finished", finished: f });
    const onProgress = (p) => setProgress(p);
    const onReplaced = () => setReplaced(true);
    s.on("connect", join); s.on("room:state", onState); s.on("question:show", onShow); s.on("question:reveal", onReveal); s.on("room:finished", onFinished); s.on("room:progress", onProgress); s.on("room:replaced", onReplaced);
    if (s.connected) join(); else s.connect();
    return () => { s.off("connect", join); s.off("room:state", onState); s.off("question:show", onShow); s.off("question:reveal", onReveal); s.off("room:finished", onFinished); s.off("room:progress", onProgress); s.off("room:replaced", onReplaced); };
  }, [code]);

  const q = st?.question;
  const { left, frac } = useCountdown(q, st?.status === "question");
  const link = `${location.origin}/xona/${code}`;

  const answer = useCallback(async (i) => {
    if (picked != null || st?.status !== "question") return;
    setPicked(i);
    const r = await ask("answer:submit", { questionId: q.id, choice: i });
    if (r?.error) { setError(r.error); setPicked(null); }
  }, [picked, st?.status, q]);

  if (replaced) return <div className="card mx-auto mt-10 max-w-md text-center"><Icon name="alert" size={26} className="mx-auto mb-2 text-warn-text" /><h1 className="mb-1">Boshqa oynada ochildi</h1><p className="mb-3 text-muted">Bu akkaunt xonani boshqa oynada ochdi. Oxirgi oyna ishlaydi.</p><button className="btn btn-primary" onClick={() => location.reload()}>Shu oynada davom etish</button></div>;
  if (error && !st) return <div role="alert" className="card mx-auto mt-10 max-w-md text-center"><Icon name="alert" size={26} className="mx-auto mb-2 text-warn-text" /><p className="mb-3">{error}</p><Link to="/jonli" className="btn btn-primary">Jonli quizga qaytish</Link></div>;
  if (!st) return <p className="text-muted">Ulanmoqda…</p>;

  const host = st.role === "host";
  const isPlayer = !!st.me; // duelda xona egasi ham o'yinchi
  const projector = host && st.mode === "class";
  const total = st.quiz.total;

  // ---------- Lobby ----------
  if (st.status === "lobby") {
    const need = st.limits.min;
    return (
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">{st.mode === "class" ? `Sinf quizi · ${st.groupName}` : "Duel"}</p>
        <h1 className="mt-1">{st.quiz.title}</h1>
        <div className="card mx-auto my-5 max-w-sm !p-6">
          <p className="text-sm text-muted">Xona kodi</p>
          <p className={`font-mono font-bold tracking-[0.3em] ${projector ? "text-6xl" : "text-4xl"}`} aria-label={`Kod: ${code.split("").join(" ")}`}>{code}</p>
          <button className="btn btn-ghost btn-sm mt-3" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Icon name={copied ? "check" : "send"} size={14} />{copied ? "Nusxalandi" : "Havolani nusxalash"}</button>
          <p className="mt-2 break-all text-xs text-muted">{link}</p>
          <div className="mt-4 flex justify-center"><QrCode value={link} size={projector ? 260 : 160} label="Xonaga qo'shilish" /></div>
        </div>
        <h2 className="mb-2 !text-base">O'yinchilar ({st.players.length}/{st.limits.max})</h2>
        <ul className="mb-5 flex flex-wrap justify-center gap-2">{st.players.map((p, i) => <li key={i} className={`badge !px-3 !py-1.5 !text-sm ${p.isMe ? "bg-brand-soft text-brand-text" : "bg-sunken text-ink"} ${p.connected ? "" : "opacity-50"}`}>{p.name}</li>)}
          {st.players.length === 0 && <li className="text-sm text-muted">Hali hech kim qo'shilmagan</li>}</ul>
        {host ? (
          <div><button className="btn btn-primary !min-h-12 !px-8" disabled={st.players.length < need} onClick={async () => { const r = await ask("room:start"); if (r?.error) setError(r.error); }}>O'yinni boshlash</button>
            {st.players.length < need && <p className="mt-2 text-sm text-muted">Boshlash uchun kamida {need} o'yinchi kerak.</p>}</div>
        ) : <p className="text-muted" aria-live="polite">Xona egasi boshlashini kuting…</p>}
        {error && <p role="alert" className="mt-3 text-sm text-bad-text">{error}</p>}
      </div>);
  }

  // ---------- Savol va oshkor qilish ----------
  if (st.status === "question" || st.status === "reveal") {
    const isReveal = st.status === "reveal";
    const rv = reveal || st.reveal;
    const countsTotal = rv ? rv.counts.reduce((a, b) => a + b, 0) : 0;
    return (
      <div className={`mx-auto ${projector ? "max-w-4xl" : "max-w-xl"}`}>
        <div className="mb-3 flex items-center gap-2 text-sm"><span className="badge bg-sunken text-muted">Savol {q.index + 1} / {total}</span><span className="badge bg-sunken text-muted">{LANG[q.language]}</span>
          {!projector && <span className="ml-auto font-semibold tabular-nums">{rv?.myScore ?? st.me?.score ?? 0} ball</span>}
          {projector && <span className="ml-auto text-muted">Kod: <b className="font-mono">{code}</b></span>}</div>
        {!isReveal && <div className="mb-4"><Timer left={left} frac={frac} /></div>}
        <section className="card">
          <h2 className={`mb-3 ${projector ? "!text-3xl" : "!text-lg"}`}><Inline text={q.prompt} /></h2>
          {q.code && <pre className={`pre mb-4 ${projector ? "!text-xl" : ""}`}>{q.code}</pre>}
          <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Variantlar">
            {q.options.map((o, i) => {
              const right = isReveal && rv?.correct === i, wrong = isReveal && picked === i && rv?.correct !== i;
              const cls = right ? "border-ok-text bg-ok-soft" : wrong ? "border-bad-text bg-bad-soft" : picked === i ? "border-brand bg-brand-soft" : "border-line-strong hover:bg-sunken";
              return (
                <li key={i}>
                  <button role="radio" aria-checked={picked === i} disabled={!isPlayer || picked != null || isReveal} onClick={() => answer(i)}
                    className={`relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-3.5 text-left transition-colors ${projector ? "py-4 text-2xl" : "py-3"} ${cls}`}>
                    {isReveal && countsTotal > 0 && <span aria-hidden className="absolute inset-y-0 left-0 bg-ink/5" style={{ width: `${(rv.counts[i] / countsTotal) * 100}%` }} />}
                    <span className="relative grid size-7 shrink-0 place-items-center rounded-full border border-current text-xs font-semibold opacity-80">{LETTERS[i]}</span>
                    <span className="relative flex-1 font-mono text-[14.5px]" style={projector ? { fontSize: "1.25rem" } : undefined}>{o}</span>
                    {isReveal && <span className="relative text-sm tabular-nums text-muted">{rv.counts[i]}</span>}
                    {right && <Icon name="check" className="relative text-ok-text" label="To'g'ri" />}{wrong && <Icon name="x" className="relative text-bad-text" label="Noto'g'ri" />}
                  </button>
                </li>);
            })}
          </ul>
          {!isReveal && isPlayer && picked != null && <p className="mt-3 text-sm text-muted" aria-live="polite">Javob qabul qilindi. Boshqalarni kutamiz…</p>}
          {!isReveal && !isPlayer && <p className="mt-3 text-muted">Javob berganlar: <b>{progress?.answered ?? st.answeredCount ?? 0}</b> / {progress?.total ?? st.players.length}</p>}
        </section>
        {isReveal && rv && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <section className="card !p-4">
              {isPlayer && <p className={`mb-1 text-lg font-bold ${rv.myPoints > 0 ? "text-ok-text" : "text-bad-text"}`}>{rv.myPoints > 0 ? `+${rv.myPoints} ball` : picked == null ? "Javob berilmadi" : "Noto'g'ri"}{rv.myPlace ? <span className="ml-2 text-sm font-normal text-muted">{rv.myPlace}-o'rin</span> : null}</p>}
              <p className="text-sm"><Inline text={rv.explanation} /></p>
            </section>
            <section className="card !p-4"><h3 className="eyebrow mb-2 !text-xs">Birinchi beshlik</h3><Board rows={rv.top5.map((r) => ({ ...r }))} /></section>
          </div>)}
        {isReveal && host && !rv?.auto && <div className="mt-4 text-right"><button className="btn btn-primary !min-h-12" onClick={() => ask("room:next")}>{rv?.last ? "Natijalarni ko'rsatish" : "Keyingi savol"}<Icon name="arrowRight" size={16} /></button></div>}
        {isReveal && rv?.auto && <p className="mt-3 text-center text-sm text-muted" aria-live="polite">{rv.last ? "Natijalar bir necha soniyadan keyin" : "Keyingi savol bir necha soniyadan keyin"}…</p>}
        {isReveal && isPlayer && !rv?.auto && <p className="mt-3 text-center text-sm text-muted">Ustoz keyingi savolga o'tishini kuting…</p>}
        {!isReveal && host && st.mode === "class" && <div className="mt-4 text-right"><button className="btn btn-ghost" onClick={() => ask("room:next")}>Vaqtni o'tkazib yuborish</button></div>}
      </div>);
  }

  // ---------- Natijalar ----------
  const f = st.finished;
  return (
    <div className={`mx-auto ${projector ? "max-w-3xl" : "max-w-xl"}`}>
      <div className="mb-4 text-center"><span className="mx-auto mb-2 grid size-12 place-items-center rounded-full bg-ok-soft text-ok-text"><Icon name="trophy" size={24} /></span>
        <h1>O'yin tugadi</h1>{f.reason === "host_away" && <p className="text-sm text-warn-text">Xona egasi qaytmagani uchun o'yin yakunlandi. Natijalar saqlandi.</p>}</div>
      <Board rows={f.places} big={projector} />
      {f.points && (f.points.participation > 0 || f.points.place > 0) && <p className="mt-3 rounded-lg bg-ok-soft px-3 py-2 text-sm text-ok-text">Guruh reytingiga: <b>+{f.points.participation + f.points.place} ball</b>{f.points.place > 0 && ` (qatnashish ${f.points.participation} + o'rin ${f.points.place})`}</p>}
      {isPlayer && f.mistakes.length > 0 && (
        <section className="mt-5"><h2 className="mb-2 !text-base">Xatolaringiz ({f.mistakes.length})</h2><p className="mb-2 text-sm text-muted">Bular takrorlash kartochkasiga qo'shildi.</p>
          <ul className="flex flex-col gap-2">{f.mistakes.map((m) => (
            <li key={m.questionId} className="card !p-3.5"><p className="font-medium"><Inline text={m.prompt} /></p>{m.code && <pre className="pre my-2">{m.code}</pre>}
              <p className="text-sm"><span className="text-bad-text">Sizniki: {m.chosen == null ? "javob yo'q" : m.options[m.chosen]}</span> · <span className="text-ok-text">To'g'ri: {m.options[m.correct]}</span></p><p className="mt-1 text-sm text-muted"><Inline text={m.explanation} /></p></li>))}</ul></section>)}
      {f.recommended && <div className="card mt-4 flex flex-wrap items-center gap-3 !p-4"><Icon name="bulb" className="text-brand-text" /><p className="flex-1 text-sm">Tavsiya etilgan masala: <b>{f.recommended.title}</b></p><Link to={`/masalalar/${f.recommended.slug}`} className="btn btn-primary btn-sm">Yechish</Link></div>}
      <div className="mt-6 flex justify-center gap-2"><Link to="/jonli" className="btn btn-primary">Yana o'ynash</Link><button className="btn btn-ghost" onClick={() => nav("/bugun")}>Bugun sahifasi</button></div>
    </div>);
}
