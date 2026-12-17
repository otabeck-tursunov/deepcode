import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";
import Icon, { Logo } from "../components/Icons.jsx";
import TelegramLogin, { useTelegramConfig } from "../components/TelegramLogin.jsx";

function PasswordField({ value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className="input !pr-24" type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required minLength={8} />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
        className="absolute inset-y-1 right-1 flex items-center gap-1 rounded-md px-2 text-[13px] font-medium text-muted hover:bg-sunken hover:text-ink">
        <Icon name="eye" size={16} />{show ? "Yashirish" : "Ko'rsatish"}
      </button>
    </div>
  );
}

function useSubmit(fn) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return { error, busy, run: async (e) => { e.preventDefault(); setBusy(true); setError(""); try { await fn(); } catch (err) { setError(err.message); } finally { setBusy(false); } } };
}

const Shell = ({ title, sub, children }) => (
  <div className="mx-auto mt-4 max-w-sm sm:mt-10">
    <div className="mb-5 flex flex-col items-center text-center"><Logo size={40} /><h1 className="mt-3">{title}</h1><p className="mt-1 text-sm text-muted">{sub}</p></div>
    <div className="card !p-6">{children}</div>
  </div>
);
function TelegramBlock() {
  const cfg = useTelegramConfig();
  const { finishLogin } = useAuth();
  const nav = useNavigate();
  if (!cfg?.enabled) return null;
  return (
    <div className="mb-4">
      <TelegramLogin onDone={async (u) => { await finishLogin(u); nav(u.startStep ? "/bugun" : "/boshlash"); }} />
      <p className="mt-2 text-center text-xs text-muted">Parol va telefon raqami kerak emas: botga Start bosasiz xolos.</p>
      <div className="my-4 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />yoki<span className="h-px flex-1 bg-line" /></div>
    </div>);
}

const ErrorLine = ({ text }) => text ? <p role="alert" className="flex items-start gap-2 rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad-text"><Icon name="alert" size={16} className="mt-0.5" />{text}</p> : null;

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const f = useSubmit(async () => { await register(name, password); nav("/boshlash"); });
  return (
    <Shell title="Ro'yxatdan o'tish" sub="Faqat ism va parol — 1 daqiqa">
      <TelegramBlock />
      <form onSubmit={f.run} className="flex flex-col gap-4">
        <label className="label">Ismingiz<span className="help">Taxallus ham bo'ladi</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoFocus autoComplete="nickname" />
        </label>
        <label className="label">Parol<span className="help">Kamida 8 belgi</span>
          <PasswordField value={password} onChange={setPassword} autoComplete="new-password" />
        </label>
        <ErrorLine text={f.error} />
        <button className="btn btn-primary !min-h-11" disabled={f.busy}>{f.busy ? "Kuting…" : "Boshlash"}</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">Akkauntingiz bormi? <Link to="/kirish" className="font-medium text-brand-text underline">Kirish</Link></p>
    </Shell>
  );
}

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const f = useSubmit(async () => { const u = await login(username, password); nav(u.startStep ? "/bugun" : "/boshlash"); });
  return (
    <Shell title="Qaytganingiz bilan" sub="Akkauntingizga kiring">
      <TelegramBlock />
      <form onSubmit={f.run} className="flex flex-col gap-4">
        <label className="label">Login
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus autoComplete="username" autoCapitalize="none" />
        </label>
        <label className="label">Parol<PasswordField value={password} onChange={setPassword} autoComplete="current-password" /></label>
        <ErrorLine text={f.error} />
        <button className="btn btn-primary !min-h-11" disabled={f.busy}>{f.busy ? "Kuting…" : "Kirish"}</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">Akkaunt yo'qmi? <Link to="/royxat" className="font-medium text-brand-text underline">Ro'yxatdan o'ting</Link></p>
    </Shell>
  );
}
