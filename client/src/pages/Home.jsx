import { Link, Navigate } from "react-router-dom";
import { APP_NAME } from "../config.js";
import { useAuth } from "../lib/auth.jsx";
import Icon from "../components/Icons.jsx";

const FEATURES = [
  ["code", "Masalalar", "Osondan qiyinga, qadam-baqadam. Kodni shu yerning o'zida yozing va darhol natijani ko'ring."],
  ["repeat", "Takrorlash", "Bilganingizni unutmaslik uchun aqlli takrorlash: kerakli payt, kerakli kartochka."],
  ["trophy", "Reyting", "Hafta har dushanba noldan boshlanadi: yangi kelgan ham g'olib bo'la oladi."],
];

export default function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to="/bugun" replace />;
  return (
    <div className="mx-auto max-w-3xl py-6 sm:py-12">
      <div className="text-center">
        <p className="badge mb-4 bg-brand-soft text-brand-text">Python va JavaScript — o'zbek tilida</p>
        <h1 className="!text-[2rem] !leading-[1.15] sm:!text-5xl">Kod yozishni <span className="text-brand-text">amalda</span> o'rganing</h1>
        <p className="mx-auto mt-4 max-w-xl text-[17px] text-muted">{APP_NAME}da dars, masala, takrorlash va quiz bir joyda. Ro'yxatdan o'tmasdan ham birinchi masalani hoziroq yechib ko'rishingiz mumkin.</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/masalalar/ikki-son-yigindisi" className="btn btn-primary !min-h-12 !px-6 !text-base">Ro'yxatsiz sinab ko'rish<Icon name="arrowRight" /></Link>
          <Link to="/royxat" className="btn btn-ghost !min-h-12 !px-6 !text-base">Ro'yxatdan o'tish</Link>
        </div>
        <p className="mt-3 text-[13px] text-muted">Birinchi qadamdagi 3 ta masala ochiq. Ro'yxatdan o'tish 1 daqiqa oladi: faqat ism va parol.</p>
      </div>
      <ul className="mt-12 grid gap-4 sm:grid-cols-3">
        {FEATURES.map(([icon, t, d]) => (
          <li key={t} className="card !p-4">
            <span className="mb-3 grid size-9 place-items-center rounded-lg bg-brand-soft text-brand-text"><Icon name={icon} /></span>
            <h2 className="mb-1 !text-base">{t}</h2>
            <p className="text-sm text-muted">{d}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
