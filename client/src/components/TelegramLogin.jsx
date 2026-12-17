import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api.js";
import Icon from "./Icons.jsx";

let configPromise;
export const telegramConfig = () => (configPromise ||= api("/auth/telegram/config").catch(() => ({ enabled: false })));

export function useTelegramConfig() {
  const [cfg, setCfg] = useState(null);
  useEffect(() => { telegramConfig().then(setCfg); }, []);
  return cfg;
}

// Botga "Start" bosiladi, sayt esa o'zi kirishni tugatadi (har 2 soniyada so'rab turadi)
export default function TelegramLogin({ mode = "login", onDone, className = "" }) {
  const [phase, setPhase] = useState("idle");   // idle | starting | waiting | error
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const timer = useRef(null);
  const run = useRef(0);
  useEffect(() => () => { clearTimeout(timer.current); run.current++; }, []);

  async function begin() {
    const my = ++run.current;
    setPhase("starting"); setError("");
    // Oyna bosish paytida ochiladi (brauzer bloklamasligi uchun), manzil keyin qo'yiladi
    const win = window.open("", "_blank");
    try {
      const s = await api("/auth/telegram/start", { method: "POST", body: mode === "link" ? { link: true } : {} });
      if (my !== run.current) return;
      setUrl(s.url); setPhase("waiting");
      if (win && !win.closed) win.location.href = s.url;
      const deadline = Date.now() + s.expiresIn * 1000;
      const tick = async () => {
        if (my !== run.current) return;
        try {
          const r = await api("/auth/telegram/poll", { method: "POST", body: { token: s.token, pollSecret: s.pollSecret } });
          if (my !== run.current) return;
          if (r.status === "ok") { setPhase("idle"); return onDone(r.user, r); }
          if (r.status === "failed") { setError(r.error || "Telegram orqali kirib bo'lmadi"); return setPhase("error"); }
          if (r.status === "expired" || Date.now() > deadline) { setError("Havola eskirdi. Qaytadan urinib ko'ring."); return setPhase("error"); }
        } catch (e) { if (e.status === 404) { setError("So'rov topilmadi. Qaytadan urinib ko'ring."); return setPhase("error"); } }
        timer.current = setTimeout(tick, 2000);
      };
      timer.current = setTimeout(tick, 1500);
    } catch (e) { win?.close(); if (my === run.current) { setError(e.message); setPhase("error"); } }
  }
  function cancel() { run.current++; clearTimeout(timer.current); setPhase("idle"); }

  if (phase === "waiting") return (
    <div className={`rounded-xl border border-brand bg-brand-soft p-4 ${className}`} role="status" aria-live="polite">
      <p className="mb-1 flex items-center gap-2 font-semibold"><Icon name="clock" size={17} className="animate-pulse" />Telegram'da tasdiqlang</p>
      <ol className="mb-3 list-decimal pl-5 text-sm leading-6">
        <li>Ochilgan Telegram oynasida botdagi <b>Start</b> tugmasini bosing.</li>
        <li>Shu sahifaga qayting: {mode === "link" ? "akkaunt ulanadi" : "kirish avtomatik bajariladi"}.</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <a href={url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm"><Icon name="send" size={15} />Telegram'ni ochish</a>
        <button type="button" className="btn btn-quiet btn-sm" onClick={cancel}>Bekor qilish</button>
      </div>
    </div>);

  return (
    <div className={className}>
      <button type="button" onClick={begin} disabled={phase === "starting"} className="btn w-full !min-h-12 bg-[#229ED9] text-white hover:bg-[#1c8bc0] !text-[15px]">
        <Icon name="send" size={18} />{phase === "starting" ? "Kuting…" : mode === "link" ? "Telegram'ni ulash" : "Telegram orqali kirish"}
      </button>
      {phase === "error" && <p role="alert" className="mt-2 text-sm text-bad-text">{error}</p>}
    </div>
  );
}
