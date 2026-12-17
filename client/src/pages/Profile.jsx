import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import ActivityCalendar from "../components/ActivityCalendar.jsx";
import Icon from "../components/Icons.jsx";
import Avatar from "../components/Avatar.jsx";
import { toAvatarDataUrl } from "../lib/image.js";
import TelegramLogin, { useTelegramConfig } from "../components/TelegramLogin.jsx";

function Ring({ label, solved, total, color }) {
  const r = 28, c = 2 * Math.PI * r, frac = total ? solved / total : 0;
  return (
    <div className="flex flex-col items-center gap-1 text-sm">
      <svg width="80" height="80" viewBox="0 0 80 80" role="img" aria-label={`${label}: ${solved} / ${total}`}>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--cal-0)" strokeWidth="8" />
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="8" strokeDasharray={`${c * frac} ${c}`} strokeLinecap="round" transform="rotate(-90 40 40)" />
        <text x="40" y="45" textAnchor="middle" fontSize="16" fontWeight="650" fill="currentColor">{solved}</text>
      </svg>
      <span className="font-medium">{label}</span><span className="text-xs text-muted tabular-nums">{solved} / {total}</span>
    </div>
  );
}

const Bar = ({ title, solved, total }) => (
  <li className="flex items-center gap-3 text-sm">
    <span className="w-28 shrink-0 truncate sm:w-36">{title}</span>
    <span className="h-2 flex-1 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-brand" style={{ width: total ? `${(solved / total) * 100}%` : 0 }} /></span>
    <span className="w-10 text-right text-xs text-muted tabular-nums">{solved}/{total}</span>
  </li>
);

const Stat = ({ label, value, icon }) => (
  <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
    <span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand-text"><Icon name={icon} /></span>
    <div><p className="text-xl leading-tight font-bold tabular-nums">{value}</p><p className="text-xs text-muted">{label}</p></div>
  </div>
);


// Profil rasmi va qisqa bio
function EditProfile({ user, setUser, onSaved }) {
  const [bio, setBio] = useState(user.bio || "");
  const [preview, setPreview] = useState(null);   // yangi rasm (data URL)
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const file = useRef(null);
  const shown = remove ? { ...user, avatarV: 0 } : user;

  async function pick(e) {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    setError(""); setSaved(false);
    try { setPreview(await toAvatarDataUrl(f)); setRemove(false); } catch (err) { setError(err.message); }
  }
  async function save() {
    setBusy(true); setError(""); setSaved(false);
    try {
      const body = { bio: bio.trim() || null };
      if (preview) body.avatar = preview; else if (remove) body.avatar = null;
      const d = await api("/auth/profile", { method: "POST", body });
      setUser(d.user); setPreview(null); setRemove(false); setSaved(true); onSaved?.(d.user);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }
  return (
    <section className="card flex flex-col gap-4">
      <h2>Profilni tahrirlash</h2>
      <div className="flex flex-wrap items-center gap-4">
        {preview ? <img src={preview} alt="Yangi rasm" width={72} height={72} className="size-[72px] rounded-full object-cover" /> : <Avatar user={shown} size={72} />}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}>Rasm tanlash</button>
            {(user.avatarV > 0 || preview) && !remove && <button type="button" className="btn btn-quiet btn-sm" onClick={() => { setPreview(null); setRemove(true); setSaved(false); }}>Rasmni olib tashlash</button>}
          </div>
          <p className="text-xs text-muted">Rasm kvadrat qilib kesiladi va kichraytiriladi. Faqat tizimga kirganlar ko'radi.</p>
        </div>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={pick} aria-label="Profil rasmini tanlash" />
      </div>
      <label className="label">O'zingiz haqingizda
        <textarea className="input !min-h-20 resize-y" value={bio} maxLength={160} rows={3} placeholder="Masalan: Python o'rganyapman, kelajakda backend dasturchi bo'lmoqchiman" onChange={(e) => { setBio(e.target.value); setSaved(false); }} />
        <span className="help text-right tabular-nums">{bio.length} / 160</span>
      </label>
      {error && <p role="alert" className="text-sm text-bad-text">{error}</p>}
      <div className="flex items-center gap-3"><button className="btn btn-primary" disabled={busy} onClick={save}>{busy ? "Saqlanmoqda…" : "Saqlash"}</button>{saved && <span className="text-sm text-ok-text" role="status">Saqlandi</span>}</div>
    </section>
  );
}

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const params = useParams();
  const username = params.username || user.username;
  const [profile, setProfile] = useState(null);
  const [activity, setActivity] = useState(null);
  const [error, setError] = useState("");
  const tgCfg = useTelegramConfig();
  useEffect(() => {
    setProfile(null);
    Promise.all([api(`/users/${username}`), api(`/users/${username}/activity`)]).then(([p, a]) => { setProfile(p); setActivity(a); }).catch((e) => setError(e.message));
  }, [username]);

  async function toggleNotify() { setUser((await api("/auth/settings", { method: "POST", body: { notify: !user.notify } })).user); }
  async function toggleHidden() { setUser((await api("/auth/settings", { method: "POST", body: { hidden: !user.hidden } })).user); }
  async function remove() {
    if (!confirm("Akkaunt va barcha ma'lumotlar o'chadi. Davom etasizmi?")) return;
    await api("/auth/me", { method: "DELETE" });
    await logout().catch(() => {});
    location.href = "/";
  }
  if (error) return <p role="alert" className="text-bad-text">{error}</p>;
  if (!profile) return <p className="text-muted">Yuklanmoqda…</p>;
  const s = profile.solved;
  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-4">
        <Avatar user={profile} size={72} />
        <div className="min-w-0">
          <h1 className="truncate">{profile.name}</h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted"><span className="badge bg-brand-soft text-brand-text">{profile.title}</span><span className="font-mono text-xs">{profile.username.toUpperCase()}</span></p>
          {profile.bio && <p className="mt-1.5 max-w-prose text-sm break-words whitespace-pre-line">{profile.bio}</p>}
        </div>
      </header>

      {profile.isSelf && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon="trophy" label="Umumiy ball" value={profile.totalPoints} />
          <Stat icon="trendUp" label="Shu hafta" value={profile.weekPoints} />
          <Stat icon="check" label="Yechilgan masala" value={s.all.solved} />
          <Stat icon="flame" label="Joriy streak" value={activity.currentStreak} />
        </div>
      )}

      <section className="card">
        <h2 className="mb-4">Problems Solved <span className="ml-1 text-sm font-normal text-muted tabular-nums">{s.all.solved} / {s.all.total}</span></h2>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Ring label="Easy" {...s.easy} color="var(--cal-3)" /><Ring label="Medium" {...s.medium} color="#d98a14" /><Ring label="Hard" {...s.hard} color="#e0405f" />
          <div className="ml-auto text-sm">{profile.isSelf
            ? <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1"><dt className="text-muted">Python</dt><dd className="font-semibold tabular-nums">{profile.byLanguage.python}</dd><dt className="text-muted">JavaScript</dt><dd className="font-semibold tabular-nums">{profile.byLanguage.javascript}</dd></dl>
            : <p><span className="text-muted">G'alabalar: </span><b>{profile.wins}</b></p>}</div>
        </div>
      </section>

      <section className="card"><h2 className="mb-3">Faollik</h2><ActivityCalendar data={activity} /></section>

      {profile.isSelf && (<>
        <div className="grid gap-5 md:grid-cols-2">
          <section className="card"><h2 className="mb-3">Qadamlar</h2><ul className="flex flex-col gap-3">{profile.bySteps.map((x) => <Bar key={x.id} {...x} />)}</ul></section>
          <section className="card"><h2 className="mb-3">Teglar</h2><ul className="flex flex-col gap-3">{profile.byTags.map((x) => <Bar key={x.id} {...x} />)}</ul></section>
        </div>
        <EditProfile user={user} setUser={setUser} onSaved={(u) => setProfile((p) => ({ ...p, bio: u.bio, avatarV: u.avatarV }))} />
        <section className="card flex flex-col gap-4">
          <h2>Sozlamalar</h2>
          <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-1 size-4 accent-[var(--brand)]" checked={!!user.hidden} onChange={toggleHidden} /><span><b className="font-medium">Meni reytingdan yashirish</b><br /><span className="text-muted">Ismingiz reyting jadvalida ko'rinmaydi.</span></span></label>
          {tgCfg?.enabled && user.hasTelegram && (
            <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-1 size-4 accent-[var(--brand)]" checked={user.notify !== false} onChange={toggleNotify} /><span><b className="font-medium">Telegram eslatmalari</b><br /><span className="text-muted">Bugungi kartochkalar va vazifa muddati haqida xabar keladi.</span></span></label>)}
          {tgCfg?.enabled && (
            <div className="flex flex-col gap-2 text-sm"><b className="font-medium">Telegram</b>
              {user.hasTelegram ? <p className="flex items-center gap-2 text-ok-text"><Icon name="checkCircle" size={16} />Ulangan: botga Start bosib kira olasiz. Parolni unutsangiz ham kirish mumkin.</p>
                : <><p className="text-muted">Ulasangiz, parolsiz kirish va parolni tiklash mumkin bo'ladi.</p><TelegramLogin mode="link" className="max-w-xs" onDone={(u) => setUser(u)} /></>}
            </div>)}
          {user.groups?.length > 0 && <p className="text-sm"><span className="text-muted">Guruhlar: </span>{user.groups.map((g) => g.name).join(", ")}</p>}
          <button onClick={remove} className="btn btn-danger btn-sm self-start">Akkauntni o'chirish</button>
        </section>
      </>)}
    </div>
  );
}
