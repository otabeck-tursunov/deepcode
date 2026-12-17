import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { Inline } from "../components/Markdown.jsx";
import Icon from "../components/Icons.jsx";

const LANG = { python: "Python", javascript: "JavaScript" };
const TYPE = { term: "Atama", output: "Natija", blank: "Bo'sh joy", compare: "Taqqoslash", quiz: "Quizdagi xato" };
const Code = ({ code, language }) => <div><p className="eyebrow mb-1 !text-[11px]">{LANG[language]}</p><pre className="pre">{code}</pre></div>;

function Face({ card, back }) {
  if (!back) return (
    <div className="flex flex-col gap-3">
      <p className="text-lg font-medium"><Inline text={card.front} /></p>
      {card.code && card.type !== "term" && <Code code={card.code} language={card.language} />}
    </div>);
  return (
    <div className="flex flex-col gap-3">
      {card.type === "compare" ? <Code code={card.back} language={card.backLanguage} />
        : card.type === "blank" ? <Code code={card.back} language={card.language} />
        : <p className="text-lg font-medium"><Inline text={card.back} /></p>}
      {card.type === "term" && card.code && <Code code={card.code} language={card.language} />}
      {card.explanation && <p className="rounded-lg bg-info-soft px-3 py-2 text-sm text-info-text"><Inline text={card.explanation} /></p>}
    </div>);
}

export default function Review() {
  const [queue, setQueue] = useState(null);
  const [total, setTotal] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [bonus, setBonus] = useState(0);
  const [reviewed, setReviewed] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api("/cards/today").then((d) => { setQueue(d.cards); setTotal(d.cards.length); }).catch((e) => setError(e.message)); }, []);

  const rate = useCallback(async (rating) => {
    if (busy || !queue?.length) return;
    setBusy(true);
    const card = queue[0];
    try {
      const r = await api(`/cards/${encodeURIComponent(card.id)}/review`, { method: "POST", body: { rating } });
      setReviewed((n) => n + 1);
      if (r.bonus) setBonus(r.bonus);
      // "Bilmadim" shu kuni qaytadi: navbat oxiriga qo'yiladi
      setQueue((q) => (r.sameDay ? [...q.slice(1), card] : q.slice(1)));
      setFlipped(false);
    } catch (e) { setError(e.message); }
    setBusy(false);
  }, [busy, queue]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input,textarea,select,.cm-editor")) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped(true); }
      if (flipped && ["1", "2", "3"].includes(e.key)) rate(Number(e.key));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, rate]);

  if (error) return <p role="alert" className="text-bad-text">{error}</p>;
  if (!queue) return <p className="text-muted">Yuklanmoqda…</p>;

  if (queue.length === 0) return (
    <div className="card mx-auto mt-6 max-w-md text-center">
      <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-ok-soft text-ok-text"><Icon name="checkCircle" size={24} /></span>
      <h1 className="mb-1">{reviewed ? "Bugungi navbat tugadi" : "Takrorlash uchun kartochka yo'q"}</h1>
      <p className="mb-1 text-muted">{reviewed ? `Bugun ${reviewed} marta takrorladingiz.` : "Yangi kartochkalar dars va qadamlarni o'qigach ochiladi."}</p>
      {bonus > 0 && <p className="mb-3 font-medium text-ok-text">+{bonus} ball: bugungi navbat tugatildi</p>}
      <div className="mt-4 flex justify-center gap-2"><Link to="/bugun" className="btn btn-primary">Bugun</Link><Link to="/yol" className="btn btn-ghost">O'quv yo'li</Link></div>
    </div>);

  const card = queue[0];
  const done = Math.max(0, total - queue.length);
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center gap-3">
        <h1 className="!text-xl">Takrorlash</h1>
        <span className="ml-auto text-sm text-muted tabular-nums">Qoldi: {queue.length}</span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${total ? Math.min(100, (done / Math.max(total, done + queue.length)) * 100) : 0}%` }} /></div>
      <section className="card min-h-64 !p-5" aria-live="polite">
        <div className="mb-4 flex items-center gap-2">
          <span className="badge bg-sunken text-muted">{TYPE[card.type]}</span>
          <span className="badge bg-sunken text-muted">{LANG[card.language]}{card.type === "compare" ? ` → ${LANG[card.backLanguage]}` : ""}</span>
          {card.state === "new" && <span className="badge bg-brand-soft text-brand-text">Yangi</span>}
        </div>
        <Face card={card} back={flipped} />
      </section>
      <div className="mt-4">
        {!flipped ? (
          <button className="btn btn-primary w-full !min-h-12" onClick={() => setFlipped(true)}>Javobni ko'rsatish <kbd className="ml-1 hidden rounded border border-white/40 px-1.5 text-xs sm:inline">Space</kbd></button>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <button className="btn btn-danger !min-h-12 flex-col !gap-0" disabled={busy} onClick={() => rate(1)}><span>Bilmadim</span><span className="text-[11px] font-normal text-muted">shu kuni qaytadi</span></button>
            <button className="btn btn-ghost !min-h-12 flex-col !gap-0" disabled={busy} onClick={() => rate(2)}><span>Qiynaldim</span><span className="text-[11px] font-normal text-muted">tez qaytadi</span></button>
            <button className="btn btn-primary !min-h-12 flex-col !gap-0" disabled={busy} onClick={() => rate(3)}><span>Bildim</span><span className="text-[11px] font-normal text-white/80">keyingi kunlarga</span></button>
          </div>
        )}
      </div>
    </div>
  );
}
