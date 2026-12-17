import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import Icon from "../components/Icons.jsx";

const Choice = ({ title, sub, onClick }) => (
  <button onClick={onClick} className="flex w-full items-center gap-3 rounded-xl border border-line-strong bg-surface px-4 py-3.5 text-left transition-colors hover:border-brand hover:bg-brand-soft">
    <span className="flex-1"><span className="block font-semibold">{title}</span>{sub && <span className="text-[13px] text-muted">{sub}</span>}</span>
    <Icon name="chevronRight" className="text-muted" />
  </button>
);

export default function Onboarding() {
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const [language, setLanguage] = useState(null);
  const [error, setError] = useState("");

  async function finish(experience) {
    try {
      const d = await api("/auth/onboarding", { method: "POST", body: { language, experience } });
      setUser(d.user);
      try { localStorage.setItem("lang", language); } catch {}
      const next = await api("/problems/next");
      nav(next.slug ? `/masalalar/${next.slug}` : "/masalalar");
    } catch (e) { setError(e.message); }
  }

  return (
    <div className="mx-auto mt-4 max-w-sm sm:mt-10">
      <div className="mb-5 text-center">
        <p className="badge bg-brand-soft text-brand-text">Savol {language ? 2 : 1} / 2</p>
        <h1 className="mt-3">{language ? "Tajribangiz qanday?" : `Salom, ${user.name}! Qaysi til?`}</h1>
        <p className="mt-1 text-sm text-muted">Login: <b className="font-mono text-ink">{user.username.toUpperCase()}</b> — eslab qoling.</p>
      </div>
      <div className="flex flex-col gap-3">
        {!language ? (<>
          <Choice title="Python" sub="Boshlovchilar uchun eng qulay" onClick={() => setLanguage("python")} />
          <Choice title="JavaScript" sub="Veb va brauzer tili" onClick={() => setLanguage("javascript")} />
        </>) : (<>
          <Choice title="Noldan" sub="Hech qachon kod yozmaganman" onClick={() => finish("noldan")} />
          <Choice title="Biroz bilaman" sub="O'zgaruvchi va shartni bilaman" onClick={() => finish("biroz")} />
          <Choice title="Erkin yozaman" sub="Sikl va ro'yxat bilan ishlayman" onClick={() => finish("erkin")} />
        </>)}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-bad-text">{error}</p>}
    </div>
  );
}
