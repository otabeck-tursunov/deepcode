import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import Icon from "../components/Icons.jsx";
import Avatar from "../components/Avatar.jsx";

const PERIODS = [["hafta", "Hafta"], ["oy", "Oy"], ["umumiy", "Umumiy"]];
const MEDAL = { 1: "bg-[#f5d36b] text-[#5a4300]", 2: "bg-[#d5dbe3] text-[#3b4452]", 3: "bg-[#e6b48a] text-[#5e3411]" };

const Place = ({ n }) => MEDAL[n]
  ? <span className={`grid size-7 place-items-center rounded-full text-[13px] font-bold ${MEDAL[n]}`}>{n}</span>
  : <span className="grid size-7 place-items-center text-sm text-muted tabular-nums">{n}</span>;

const Delta = ({ v }) => v == null ? null : v > 0
  ? <span className="inline-flex items-center gap-0.5 text-ok-text"><Icon name="up" size={13} />{v}</span>
  : v < 0 ? <span className="inline-flex items-center gap-0.5 text-bad-text"><Icon name="down" size={13} />{-v}</span> : <span className="text-muted">—</span>;

function Row({ r, me }) {
  return (
    <tr className={`border-t border-line ${r.id === me ? "bg-brand-soft" : ""}`}>
      <td className="w-12 py-2.5 pl-4"><Place n={r.place} /></td>
      <td className="py-2.5 pr-2">
        <Link to={`/u/${r.username}`} className="flex items-center gap-2.5 font-medium hover:underline">
          <Avatar user={r} size={32} />
          <span className="min-w-0"><span className="block truncate">{r.name}</span><span className="block text-xs font-normal text-muted sm:hidden">{r.title}</span></span>
        </Link>
      </td>
      <td className="hidden py-2.5 text-muted sm:table-cell">{r.title}</td>
      <td className="py-2.5 text-right font-semibold tabular-nums">{r.points}</td>
      <td className="py-2.5 pr-4 text-right text-sm tabular-nums"><Delta v={r.delta} /></td>
    </tr>
  );
}

export default function Rating() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const groups = user.groups || [];
  const davr = sp.get("davr") || "hafta";
  const guruh = sp.get("guruh") || (groups[0] ? String(groups[0].id) : "hamma"); // guruhda bo'lsa standart
  const sahifa = Number(sp.get("sahifa") || 0);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { setData(null); api(`/rating?davr=${davr}&guruh=${guruh}&sahifa=${sahifa}`).then(setData).catch((e) => setError(e.message)); }, [davr, guruh, sahifa]);
  const set = (k, v) => { const n = new URLSearchParams(sp); n.set(k, v); if (k !== "sahifa") n.delete("sahifa"); setSp(n, { replace: true }); };

  return (
    <div>
      <div className="mb-5"><h1>Reyting</h1><p className="text-muted">Faqat hamma ola oladigan ballar hisoblanadi.</p></div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="seg" role="group" aria-label="Davr">{PERIODS.map(([k, t]) => <button key={k} aria-pressed={davr === k} onClick={() => set("davr", k)}>{t}</button>)}</div>
        <div className="seg" role="group" aria-label="Doira">
          <button aria-pressed={guruh === "hamma"} onClick={() => set("guruh", "hamma")}>Hamma</button>
          {groups.map((g) => <button key={g.id} aria-pressed={guruh === String(g.id)} onClick={() => set("guruh", String(g.id))}>Guruhim · {g.name}</button>)}
        </div>
      </div>
      {error && <p role="alert" className="text-bad-text">{error}</p>}
      {!data && !error && <p className="text-muted">Yuklanmoqda…</p>}
      {data && (<>
        {data.lastWeek && (data.lastWeek.top3.length > 0 || data.lastWeek.mostImproved) && (
          <section className="card mb-4 !p-4" aria-label="O'tgan hafta yakuni">
            <h2 className="mb-2 flex items-center gap-2 !text-base"><Icon name="medal" className="text-brand-text" />O'tgan hafta yakuni</h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
              {data.lastWeek.top3.map((t) => <li key={t.username} className="flex items-center gap-2"><Place n={t.place} /><Link className="font-medium hover:underline" to={`/u/${t.username}`}>{t.name}</Link><span className="text-muted">{t.points} ball</span></li>)}
              {data.lastWeek.mostImproved && <li className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-ok-soft text-ok-text"><Icon name="up" size={15} /></span><span className="text-muted">Eng ko'p o'sgan:</span><Link className="font-medium hover:underline" to={`/u/${data.lastWeek.mostImproved.username}`}>{data.lastWeek.mostImproved.name}</Link><span className="text-ok-text">+{data.lastWeek.mostImproved.growth}</span></li>}
            </ul>
          </section>
        )}
        {data.rows.length === 0 ? <div className="card text-center text-muted">Bu davrda hali ball olgan yo'q. Birinchi bo'ling!</div> : (
          <div className="card overflow-hidden !p-0">
            <table className="w-full text-[15px]">
              <thead><tr className="text-left text-xs font-semibold tracking-wide text-muted uppercase"><th className="py-2.5 pl-4">#</th><th className="py-2.5">Ism</th><th className="hidden py-2.5 sm:table-cell">Unvon</th><th className="py-2.5 text-right">Ball</th><th className="py-2.5 pr-4 text-right">{davr === "hafta" ? "Haftaga" : ""}</th></tr></thead>
              <tbody>{data.rows.map((r) => <Row key={r.id} r={r} me={user.id} />)}</tbody>
            </table>
          </div>
        )}
        <div className="mt-3 flex items-center gap-2">
          {sahifa > 0 && <button className="btn btn-ghost btn-sm" onClick={() => set("sahifa", sahifa - 1)}><Icon name="arrowLeft" size={15} />Oldingi</button>}
          {(sahifa + 1) * data.pageSize < data.total && <button className="btn btn-ghost btn-sm" onClick={() => set("sahifa", sahifa + 1)}>Keyingi<Icon name="arrowRight" size={15} /></button>}
          {data.me && !data.rows.some((r) => r.id === user.id) && <button className="btn btn-ghost btn-sm ml-auto" onClick={() => set("sahifa", Math.floor((data.me.place - 1) / data.pageSize))}>Mening o'rnim</button>}
        </div>
        <div className="sticky bottom-[4.5rem] z-10 mt-4 md:bottom-4">
          <div className="card flex items-center gap-3 !border-brand !bg-brand-soft !py-3 text-sm shadow-pop">
            {data.me ? <><Place n={data.me.place} /><span className="font-semibold">Sizning o'rningiz</span><span className="text-muted">{data.me.title}</span><span className="ml-auto text-base font-bold tabular-nums">{data.me.points} ball</span></>
              : <span>Bu davrda siz hali ball olmadingiz{user.hidden ? " (reytingdan yashirinsiz)" : ""}.</span>}
          </div>
        </div>
      </>)}
    </div>
  );
}
