import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { disposePlaygrounds } from "../lib/playground.js";
import Markdown from "../components/Markdown.jsx";
import Icon from "../components/Icons.jsx";

export default function Lesson() {
  const { step } = useParams();
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const language = sp.get("til") || user.language || "python";
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setData(null); api(`/lessons/${step}?til=${language}`).then(setData).catch((e) => setError(e.message)); return disposePlaygrounds; }, [step, language]);

  async function done() {
    setBusy(true);
    await api(`/lessons/${step}/done`, { method: "POST", body: { til: language } });
    nav(`/yol?til=${language}`);
  }
  if (error) return <p role="alert" className="text-bad-text">{error}</p>;
  if (!data) return <p className="text-muted">Yuklanmoqda…</p>;
  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <Link to={`/yol?til=${language}`} className="btn btn-quiet btn-sm !-ml-2"><Icon name="arrowLeft" size={16} />O'quv yo'li</Link>
        <span className="badge ml-auto bg-sunken text-muted">{language === "python" ? "Python" : "JavaScript"}</span>
      </div>
      <Markdown source={data.markdown} />
      <div className="mt-8 flex max-w-3xl flex-wrap items-center gap-3 border-t border-line pt-5">
        <button className="btn btn-primary" onClick={done} disabled={busy}><Icon name="check" size={16} />{data.done ? "Darsni qayta tugatdim" : "Darsni tugatdim"}</button>
        <Link to={`/masalalar?qadam=${step}&til=${language}`} className="btn btn-ghost">Masalalarga o'tish<Icon name="arrowRight" size={16} /></Link>
      </div>
    </div>
  );
}
