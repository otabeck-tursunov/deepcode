import { useState } from "react";

export const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]?.toUpperCase()).join("");

// Rasm bo'lmasa yoki yuklanmasa — ismning bosh harflari
export default function Avatar({ user, size = 32, className = "" }) {
  const [failed, setFailed] = useState(false);
  const has = user.avatarV > 0 && !failed;
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.38) };
  return has ? (
    <img src={`/api/users/${user.username}/avatar?v=${user.avatarV}`} alt="" width={size} height={size} style={style} onError={() => setFailed(true)}
      className={`shrink-0 rounded-full bg-sunken object-cover ${className}`} />
  ) : (
    <span style={style} aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-brand font-semibold text-white ${className}`}>{initials(user.name)}</span>
  );
}
