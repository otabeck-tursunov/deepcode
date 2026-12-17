import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import Icon from "../components/Icons.jsx";

export default function GroupJoin() {
  const { code } = useParams();
  const { user, setUser, register } = useAuth();
  const nav = useNavigate();
  const [group, setGroup] = useState(null);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api(`/groups/join/${code}`).then(setGroup).catch((e) => setError(e.message)); }, [code]);

  async function join() {
    setBusy(true);
    try { await api("/groups/join", { method: "POST", body: { code } }); setUser((await api("/auth/me")).user); nav("/masalalar"); }
    catch (e) { setError(e.message); setBusy(false); }
  }
  async function quick(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await register(name, password, code); nav("/boshlash"); } catch (err) { setError(err.message); setBusy(false); }
  }

  if (error && !group) return <div role="alert" className="card mx-auto mt-10 max-w-sm text-center"><Icon name="alert" className="mx-auto mb-2 text-warn-text" size={28} /><p>{error}</p></div>;
  if (!group || user === undefined) return <p className="text-muted">Yuklanmoqda…</p>;
  return (
    <div className="mx-auto mt-6 max-w-sm sm:mt-10">
      <div className="mb-5 text-center">
        <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand-soft text-brand-text"><Icon name="users" size={22} /></span>
        <p className="eyebrow">Guruhga taklif</p><h1 className="mt-1">«{group.name}»</h1>
      </div>
      <div className="card !p-6">
        {user ? <button className="btn btn-primary w-full" disabled={busy} onClick={join}>Guruhga qo'shilish</button> : (
          <form onSubmit={quick} className="flex flex-col gap-4">
            <label className="label">Ismingiz<input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoComplete="nickname" /></label>
            <label className="label">Parol<span className="help">Kamida 8 belgi</span><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required autoComplete="new-password" /></label>
            <button className="btn btn-primary" disabled={busy}>Ro'yxatdan o'tib qo'shilish</button>
            <p className="text-center text-sm text-muted">Akkauntingiz bormi? <Link className="font-medium text-brand-text underline" to="/kirish">Kiring</Link>, so'ng havolani qayta oching.</p>
          </form>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-bad-text">{error}</p>}
      </div>
    </div>
  );
}
