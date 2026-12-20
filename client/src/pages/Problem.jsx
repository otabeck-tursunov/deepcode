import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { createRunner } from "../lib/runner.js";
import { loadCode, saveCode, addTrialSubmission } from "../lib/drafts.js";
import { explainError } from "../lib/errors.js";
import CodeEditor from "../components/CodeEditor.jsx";
import SymbolBar from "../components/SymbolBar.jsx";
import Icon, { DiffBadge } from "../components/Icons.jsx";

const STATUS = {
  accepted: ["Qabul qilindi", "ok", "checkCircle"],
  wrong_answer: ["Javob noto'g'ri", "bad", "xCircle"],
  runtime_error: ["Kodda xato", "bad", "alert"],
  time_limit: ["Vaqt tugadi", "warn", "clock"],
  memory_limit: ["Xotira tugadi", "warn", "alert"],
};
const TONE = { ok: "bg-ok-soft text-ok-text", bad: "bg-bad-soft text-bad-text", warn: "bg-warn-soft text-warn-text" };
const show = (v) => JSON.stringify(v);

// `kod` va **qalin** bo'laklari (HTML emas, faqat matn)
function Inline({ text }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part.startsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : part);
}
const Statement = ({ text }) => <div className="prose-uz">{text.split(/\n{2,}/).map((para, i) => <p key={i}><Inline text={para} /></p>)}</div>;
const Banner = ({ tone, icon, children }) => <div className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${TONE[tone] || "bg-info-soft text-info-text"}`}><Icon name={icon} size={16} className="mt-0.5" /><div>{children}</div></div>;

export default function Problem() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [p, setP] = useState(null);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState(() => { try { return localStorage.getItem("lang") || "python"; } catch { return "python"; } });
  const [code, setCode] = useState("");
  const [tab, setTab] = useState("shart");
  const [run, setRun] = useState(null);
  const [hints, setHints] = useState([]);
  const [sol, setSol] = useState(null);
  const [showTags, setShowTags] = useState(false);
  const [next, setNext] = useState(null);
  const [judged, setJudged] = useState(null);
  const alive = useRef(true);
  const editor = useRef(null);
  const runner = useRef(null);
  useEffect(() => () => { alive.current = false; }, []);

  useEffect(() => {
    setP(null); setError(null); setRun(null); setHints([]); setSol(null); setShowTags(false); setNext(null); setJudged(null); setTab("shart");
    api(`/problems/${slug}`).then(setP).catch(setError);
  }, [slug, user?.id]);

  useEffect(() => {
    if (!p) return;
    const initial = loadCode(p.slug, language) ?? p.starter[language];
    setCode(initial);
    editor.current?.reset?.(initial);
  }, [p?.slug, language]); // eslint-disable-line

  useEffect(() => { runner.current?.dispose(); runner.current = null; return () => { runner.current?.dispose(); runner.current = null; }; }, [language]);

  const onChange = (v) => { setCode(v); saveCode(slug, language, v); };
  const getRunner = () => (runner.current ||= createRunner(language));

  async function execute(kind) {
    const tests = kind === "check" ? p.tests.filter((t) => t.sample) : p.tests;
    setJudged(null);
    setRun({ busy: true, kind });
    setTab("natija");
    let res;
    try { res = await getRunner().run({ code, fn: p.fn[language], tests, timeLimitMs: p.timeLimitMs, io: p.io }); }
    catch (e) { setRun({ kind, status: "runtime_error", results: [{ error: String(e.message), out: "" }], tests }); return; }
    let saved = null;
    if (kind === "submit") {
      const body = { problemSlug: p.slug, language, code, browserStatus: res.status };
      if (user) {
        try {
          const d = await api("/submissions", { method: "POST", body });
          saved = "server";
          if (d.judging) pollJudge(d.submission.id);
          setP((x) => ({ ...x, attempts: x.attempts + 1, solved: x.solved || res.status === "accepted" }));
        } catch (e) { saved = "error:" + e.message; }
      } else { addTrialSubmission(body); saved = "trial"; }
      if (res.status === "accepted" && user) api(`/problems/next?from=${p.slug}`).then((d) => setNext(d.slug)).catch(() => {});
    }
    setRun({ kind, status: res.status, results: res.results, tests, saved });
  }

  async function pollJudge(id) {
    setJudged({ state: "pending" });
    for (let i = 0; i < 40 && alive.current; i++) {
      await new Promise((r) => setTimeout(r, i < 5 ? 800 : 2000));
      try {
        const { submission } = await api(`/submissions/${id}`);
        if (submission.status !== "pending") return alive.current && setJudged({ state: "done", status: submission.status, detail: submission.detail });
      } catch { /* tarmoq xatosi: yana urinadi */ }
    }
    alive.current && setJudged({ state: "queued" });
  }
  async function getHint() {
    try { const d = await api(`/problems/${slug}/hints/${hints.length + 1}`); setHints((h) => [...h, d.hint]); } catch (e) { setHints((h) => [...h, e.message]); }
  }
  async function openSolution() {
    if (sol) return setSol(null);
    try { setSol(await api(`/problems/${slug}/solution`)); } catch (e) { setSol({ error: e.message }); }
  }

  if (error?.status === 401) return (
    <div className="card mx-auto mt-10 max-w-md text-center">
      <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand-soft text-brand-text"><Icon name="lock" size={22} /></span>
      <h1 className="mb-1">Ro'yxatdan o'ting</h1><p className="mb-4 text-muted">Birinchi qadamdagi 3 ta masala ochiq. Qolganlari uchun akkaunt kerak.</p>
      <Link to="/royxat" className="btn btn-primary">Ro'yxatdan o'tish</Link>
    </div>);
  if (error) return <p role="alert" className="text-bad-text">{error.message}</p>;
  if (!p) return <p className="text-muted">Yuklanmoqda…</p>;

  const failIdx = run?.results?.findIndex((r) => r.error || !r.passed);
  const canSolution = user && (p.solved || p.attempts >= 5);
  // Diqqat: bu komponent emas, oddiy funksiya. Komponent bo'lsa har renderda muharrir qayta quriladi va fokus yo'qoladi.
  const panel = (name, children) => <div key={name} className={`${tab === name ? "block" : "hidden"} min-w-0 md:block`}>{children}</div>;

  const statement = (
    <section className="card flex flex-col gap-4">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2"><DiffBadge d={p.difficulty} />{p.solved && <span className="badge bg-ok-soft text-ok-text"><Icon name="check" size={13} />Yechilgan</span>}</div>
        <h1>{p.title}</h1>
      </div>
      {p.earlierIncompleteStep && <Banner tone="warn" icon="alert">Avval «{p.earlierIncompleteStep}» qadamini tugatish tavsiya qilinadi, lekin davom etishingiz mumkin.</Banner>}
      <Statement text={p.statement} />
      <div>
        <h2 className="eyebrow mb-2 !text-[13px]">Namunalar</h2>
        <div className="flex flex-col gap-2">{p.tests.filter((t) => t.sample).map((t, i) => (
          <pre key={i} className="pre"><span className="text-muted">Kirish   </span>{t.args.map(show).join(", ")}{"\n"}<span className="text-muted">Chiqish  </span>{show(t.expected)}</pre>))}</div>
      </div>
      {p.io && (
        <div className="flex flex-col gap-2 text-sm">
          <h2 className="eyebrow !text-[13px]">Funksiyasiz ham yechsa bo'ladi</h2>
          <p>Boshlang'ich kodni o'chirib, qiymatlarni <code>input()</code> bilan o'qing va javobni <code>{language === "python" ? "print()" : "console.log()"}</code> bilan chiqaring. Har bir qiymat alohida qatorda keladi. Javobda bir nechta son bo'lsa, ularni bo'shliq bilan ajrating.</p>
          <pre className="pre">{language === "python" ? "x = int(input())" : "const x = Number(input());"}</pre>
        </div>
      )}
      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => setShowTags(!showTags)} aria-expanded={showTags}><Icon name="tag" size={15} />{showTags ? "Teglarni yashirish" : "Teglarni ko'rsatish"}</button>
          {hints.length < p.hintCount && <button className="btn btn-ghost btn-sm" onClick={getHint}><Icon name="bulb" size={15} />Yordam ({hints.length + 1}/{p.hintCount})</button>}
          {canSolution && <button className="btn btn-ghost btn-sm" onClick={openSolution}><Icon name="eye" size={15} />{sol ? "Yechimni yopish" : "Namuna yechim"}</button>}
        </div>
        {showTags && <p className="flex flex-wrap gap-1.5">{p.tags.map((t) => <span key={t} className="badge bg-sunken text-muted">{t}</span>)}</p>}
        {hints.map((h, i) => <Banner key={i} tone="info" icon="bulb"><b>Maslahat {i + 1}.</b> <Inline text={h} /></Banner>)}
        {sol && (sol.error ? <Banner tone="bad" icon="alert">{sol.error}</Banner> : (
          <div className="flex flex-col gap-2">
            <pre className="pre">{sol.solution[language]}</pre>
            <p className="text-sm"><Inline text={sol.explanation} /></p>
            {!sol.countsForPoints && <p className="text-xs text-muted">Yechmasdan oldin ochilgani uchun bu masaladan ball berilmaydi.</p>}
          </div>))}
      </div>
    </section>
  );

  const result = (
    <section className="card !p-4" aria-live="polite" aria-label="Natija">
      {!run && <p className="text-sm text-muted">Natija shu yerda ko'rinadi. <b className="font-medium text-ink">Tekshirish</b> namunalarni, <b className="font-medium text-ink">Yuborish</b> barcha ochiq testlarni ishga tushiradi.</p>}
      {run?.busy && <p className="flex items-center gap-2 text-sm text-muted"><Icon name="clock" size={16} className="animate-pulse" />{language === "python" ? "Python yuklanmoqda va ishlamoqda…" : "Ishlamoqda…"}</p>}
      {run && !run.busy && (() => {
        const [label, tone, icon] = STATUS[run.status];
        const bad = failIdx >= 0 ? run.results[failIdx] : null;
        const test = bad ? run.tests[bad.i ?? failIdx] : null;
        const out = run.results.map((r) => r.out).filter(Boolean).join("");
        const silent = run.status === "wrong_answer" && bad && bad.json == null && bad.stdout == null && !bad.error;
        return (
          <div className="flex flex-col gap-3">
            <h2 className={`flex items-center gap-2 !text-lg ${tone === "ok" ? "text-ok-text" : tone === "bad" ? "text-bad-text" : "text-warn-text"}`}><Icon name={icon} size={20} />{label}</h2>
            {run.status === "time_limit" && <p className="text-sm">Cheksiz sikl bo'lishi mumkin.</p>}
            {run.status === "wrong_answer" && test && bad.stdout != null && (
              <pre className="pre"><span className="text-muted">Kirish     </span>{test.args.join("\n           ")}{"\n"}<span className="text-muted">Kutilgan   </span>{[test.expected].flat().join(" ")}{"\n"}<span className="text-muted">Sizniki    </span>{bad.value}</pre>)}
            {run.status === "wrong_answer" && test && bad.stdout == null && (<>
              <pre className="pre"><span className="text-muted">Kirish     </span>{test.args.map(show).join(", ")}{"\n"}<span className="text-muted">Kutilgan   </span>{show(test.expected)}{"\n"}<span className="text-muted">Sizniki    </span>{show(bad.value)}</pre>
              {silent && <p className="text-sm">Funksiya hech narsa qaytarmadi ({language === "python" ? "None" : "null/undefined"}). <code>return</code> yozdingizmi va <b>barcha holatda</b>, jumladan bo'sh kirishda ham, qiymat qaytaryaptimi?</p>}
            </>)}
            {run.status === "runtime_error" && bad && (() => { const e = explainError(bad.noFunction ? `NameError: ${bad.error}` : bad.error); return (
              <div className="flex flex-col gap-2"><p className="text-sm">{bad.line ? <b>{bad.line}-qatorda: </b> : null}{bad.noFunction ? (p.io ? `«${bad.error}» funksiyasi ham topilmadi, ekranga javob ham chiqarilmadi.` : `«${bad.error}» nomli funksiya topilmadi. Funksiya nomini o'zgartirmang.`) : e.uz}</p><pre className="pre !text-xs">{e.original}</pre></div>); })()}
            {run.status === "accepted" && <p className="text-sm">Barcha {run.kind === "check" ? "namuna" : "ochiq"} testlardan o'tdi <span className="text-muted tabular-nums">({run.results.length}/{run.tests.length})</span>.</p>}
            {out && <div><h3 className="eyebrow mb-1 !text-xs">Chop etilgan</h3><pre className="pre">{out.slice(0, 10000)}</pre></div>}

            {judged?.state === "pending" && <Banner tone="info" icon="clock">Tekshirilmoqda… Server tasdiqlagach ball tushadi.</Banner>}
            {judged?.state === "queued" && <Banner tone="info" icon="clock">Yechim navbatda, keyinroq tekshiriladi. O'qishda davom etavering.</Banner>}
            {judged?.state === "done" && (
              <Banner tone={STATUS[judged.status][1]} icon={STATUS[judged.status][2]}>
                <b>Server: {STATUS[judged.status][0]}.</b>{" "}
                {judged.status === "accepted" && "Barcha testlardan o'tdi. Ball hisobingizga qo'shildi (agar bu masaladan hali olinmagan bo'lsa)."}
                {judged.status === "wrong_answer" && judged.detail?.secret && <>Yopiq testda yiqildi. Kirish: <code>{judged.detail.args.map(show).join(", ")}</code>. Chegara holatini tekshiring.</>}
                {judged.status === "wrong_answer" && judged.detail && !judged.detail.secret && "Ochiq testlardan birida javob noto'g'ri."}
                {judged.status === "runtime_error" && judged.detail?.reason === "output_limit" && "Chiqish hajmi juda katta."}
              </Banner>)}

            {run.saved === "trial" && <Banner tone="info" icon="user">Natijangiz saqlanishi uchun <Link className="font-medium underline" to="/royxat">ro'yxatdan o'ting</Link>: kodingiz akkauntga o'tadi.</Banner>}
            {run.saved?.startsWith("error:") && <Banner tone="bad" icon="alert">Saqlanmadi: {run.saved.slice(6)}</Banner>}
            {run.saved === "server" && run.status === "accepted" && (next
              ? <Link className="btn btn-primary self-start" to={`/masalalar/${next}`}>Keyingi masala<Icon name="arrowRight" size={16} /></Link>
              : <Link className="btn btn-ghost self-start" to="/masalalar">Masalalar ro'yxati</Link>)}
            {p.suggestion && !p.solved && <Banner tone="info" icon="bulb">Qiynalyapsizmi? Osonroq masalani sinab ko'ring: <Link className="font-medium underline" to={`/masalalar/${p.suggestion.slug}`}>{p.suggestion.title}</Link></Banner>}
          </div>
        );
      })()}
    </section>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link to="/masalalar" className="btn btn-quiet btn-sm !-ml-2"><Icon name="arrowLeft" size={16} />Masalalar</Link>
        <div className="seg ml-auto" role="group" aria-label="Dasturlash tili">
          {[["python", "Python"], ["javascript", "JavaScript"]].map(([l, t]) => (
            <button key={l} aria-pressed={language === l} onClick={() => { try { localStorage.setItem("lang", l); } catch {} setLanguage(l); }}>{t}</button>))}
        </div>
      </div>
      <div className="seg mb-3 flex w-full md:hidden" role="tablist">
        {[["shart", "Shart"], ["kod", "Kod"], ["natija", "Natija"]].map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="flex-1">{t}</button>))}
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {panel("shart", statement)}
        <div className="flex min-w-0 flex-col gap-4 md:sticky md:top-20">
          {panel("kod", (
            <div className="card !p-3">
              <div className="h-[52vh] md:h-80"><CodeEditor key={language + p.slug} ref={editor} value={code} language={language} onChange={onChange} /></div>
              <SymbolBar onInsert={(s) => editor.current?.insert(s === "\t" ? "    " : s)} />
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn btn-ghost" disabled={run?.busy} onClick={() => execute("check")}><Icon name="play" size={15} />Tekshirish</button>
                <button className="btn btn-primary" disabled={run?.busy} onClick={() => execute("submit")}><Icon name="send" size={15} />Yuborish</button>
                <button className="btn btn-quiet ml-auto" onClick={() => { if (confirm("Kod boshlang'ich holatga qaytadi.")) { editor.current?.reset(p.starter[language]); onChange(p.starter[language]); } }}><Icon name="reset" size={15} />Tiklash</button>
              </div>
            </div>
          ))}
          {panel("natija", result)}
        </div>
      </div>
    </div>
  );
}
