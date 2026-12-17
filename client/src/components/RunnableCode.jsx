import { useRef, useState } from "react";
import CodeEditor from "./CodeEditor.jsx";
import Icon from "./Icons.jsx";
import { runSnippet } from "../lib/playground.js";
import { explainError } from "../lib/errors.js";

// Darsdagi kod: shu yerning o'zida o'zgartirib ishga tushiriladi
export default function RunnableCode({ code: initial, language }) {
  const [code, setCode] = useState(initial);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const editor = useRef(null);
  const lines = code.split("\n").length;

  async function run() {
    setBusy(true);
    try { setRes(await runSnippet(language, code)); } catch (e) { setRes({ error: String(e.message), out: "" }); }
    setBusy(false);
  }
  const err = res?.status === "time_limit" ? { uz: "Vaqt tugadi. Cheksiz sikl bo'lishi mumkin.", original: "" } : res?.error ? explainError(res.error) : null;

  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-line bg-sunken px-3 py-1.5">
        <span className="eyebrow !text-[11px]">{language === "python" ? "Python" : "JavaScript"} · tahrirlash mumkin</span>
        <div className="flex gap-1">
          <button className="btn btn-quiet btn-sm" onClick={() => { editor.current?.reset(initial); setCode(initial); setRes(null); }}><Icon name="reset" size={14} />Asl holat</button>
          <button className="btn btn-primary btn-sm" disabled={busy} onClick={run}><Icon name="play" size={14} />{busy ? "Ishlamoqda…" : "Ishga tushirish"}</button>
        </div>
      </div>
      <div style={{ height: Math.min(Math.max(lines, 3), 18) * 24 + 20 }}>
        <CodeEditor ref={editor} key={language} value={code} language={language} onChange={setCode} minHeight={60} />
      </div>
      {res && (
        <div className="border-t border-line px-3 py-2.5 text-sm" aria-live="polite">
          {err && <p className="mb-1 text-bad-text">{res.line ? <b>{res.line}-qatorda: </b> : null}{err.uz}</p>}
          {err?.original && <pre className="pre !text-xs">{err.original}</pre>}
          {res.out && <pre className="pre">{res.out}</pre>}
          {!res.out && !err && <p className="text-muted">Dastur hech narsa chop etmadi.</p>}
        </div>
      )}
    </figure>
  );
}
