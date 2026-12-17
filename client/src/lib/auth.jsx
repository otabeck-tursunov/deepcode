import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "./api.js";
import { takeTrialSubmissions } from "./drafts.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

async function flushTrial() {
  for (const s of takeTrialSubmissions()) await api("/submissions", { method: "POST", body: s }).catch(() => {});
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined — yuklanmoqda
  useEffect(() => { api("/auth/me").then((d) => setUser(d.user)).catch(() => setUser(null)); }, []);

  const enter = useCallback(async (path, body) => {
    const d = await api(path, { method: "POST", body });
    setUser(d.user);
    await flushTrial();
    return d.user;
  }, []);

  const value = {
    user,
    setUser,
    register: (name, password, joinCode) => enter("/auth/register", { name, password, joinCode }),
    login: (username, password) => enter("/auth/login", { username, password }),
    // Telegram orqali kirilganda: cookie serverda o'rnatilgan, shu yerda holat yangilanadi
    finishLogin: async (u) => { setUser(u); await flushTrial(); return u; },
    logout: async () => { await api("/auth/logout", { method: "POST" }); setUser(null); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
