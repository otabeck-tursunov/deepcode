import { useEffect, useRef, useState } from "react";
import { NavLink, Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { APP_NAME } from "../config.js";
import { useAuth } from "../lib/auth.jsx";
import Icon, { Logo } from "./Icons.jsx";
import Avatar from "./Avatar.jsx";
import { Garland, Greeting, Hat, Snow } from "./NewYear.jsx";
import { newYear } from "../lib/season.js";

// Profil — doim o'ng tomonda: kompyuterda sarlavhaning o'ngida, telefonda pastki menyuning oxirida.
const MAIN = [["/bugun", "Bugun", "today"], ["/masalalar", "Masalalar", "code"], ["/takrorlash", "Takrorlash", "repeat"], ["/reyting", "Reyting", "trophy"]];
const TEACHER = ["/guruhlar", "Guruhlar", "users"];
const ADMIN = ["/admin", "Admin", "shield"];

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
}


function ThemeButton() {
  return (
    <button className="btn btn-quiet !min-h-9 !px-2" onClick={toggleTheme} aria-label="Yorug' yoki qorong'i rejim">
      <Icon name="moon" className="dark:hidden" /><Icon name="sun" className="hidden dark:block" />
    </button>
  );
}

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();
  useEffect(() => {
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open}
        className="flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-surface py-1 pr-3 pl-1 hover:bg-sunken">
        <Avatar user={user} size={32} />
        <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.name}</span>
        <Icon name="chevronDown" size={14} className="text-muted" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.username.toUpperCase()}</p>
          </div>
          <Link role="menuitem" to="/profil" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-sunken"><Icon name="user" size={16} />Profil</Link>
          {user.role === "admin" && <Link role="menuitem" to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-sunken"><Icon name="shield" size={16} />Admin</Link>}
          <button role="menuitem" className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-sunken"
            onClick={async () => { setOpen(false); await logout(); nav("/"); }}><Icon name="logout" size={16} />Chiqish</button>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const isTeacher = ["teacher", "admin"].includes(user?.role);
  const isAdmin = user?.role === "admin";
  const main = [...MAIN, ...(isTeacher ? [TEACHER] : []), ...(isAdmin ? [ADMIN] : [])];
  // Telefonda pastki menyu 5–6 ta tugma: Admin havolasi profil menyusida
  const mobile = [...MAIN, ...(isTeacher ? [TEACHER] : []), ["/profil", "Profil", "user"]];
  const link = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? "bg-brand-soft text-brand-text" : "text-muted hover:bg-sunken hover:text-ink"}`;
  const { pathname } = useLocation();
  const year = newYear();
  // Kod yozish, dars va quiz paytida qor chalg'itmasin
  const focus = /^\/(masalalar\/|dars\/|quiz\/|test\/|xona\/|takrorlash|admin)/.test(pathname);
  return (
    <div className="flex min-h-screen flex-col">
      {year && !focus && <Snow />}
      <header className="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
          <Link to="/" className="flex items-center gap-2 rounded-lg pr-2 text-[17px] font-bold tracking-tight"><span className="relative"><Logo />{year && <Hat />}</span>{APP_NAME}</Link>
          <nav className="ml-3 hidden gap-1 md:flex" aria-label="Asosiy menyu">{main.map(([to, t]) => <NavLink key={to} to={to} className={link}>{t}</NavLink>)}</nav>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeButton />
            {user ? <UserMenu user={user} logout={logout} /> : user === null && (
              <><Link to="/kirish" className="btn btn-ghost btn-sm">Kirish</Link><Link to="/royxat" className="btn btn-primary btn-sm">Boshlash</Link></>
            )}
          </div>
        </div>
        {year && <Garland />}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-28 md:pb-10">{year && (pathname === "/" || pathname === "/bugun") && <Greeting year={year} />}<Outlet /></main>
      <nav className={`fixed inset-x-0 bottom-0 z-20 grid ${mobile.length === 6 ? "grid-cols-6" : "grid-cols-5"} border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden`} aria-label="Pastki menyu">
        {mobile.map(([to, t, icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? "text-brand-text" : "text-muted"}`}>
            {({ isActive }) => (<><span className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${isActive ? "bg-brand-soft" : ""}`}><Icon name={icon} size={20} strokeWidth={isActive ? 2.1 : 1.75} /></span>{t}</>)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
