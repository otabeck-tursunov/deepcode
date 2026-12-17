// Kod har til uchun alohida saqlanadi. Sinab ko'rish natijalari akkaunt ochilganda o'tkaziladi.
const k = (slug, lang) => `code:${slug}:${lang}`;
export const loadCode = (slug, lang) => { try { return localStorage.getItem(k(slug, lang)); } catch { return null; } };
export const saveCode = (slug, lang, code) => { try { localStorage.setItem(k(slug, lang), code); } catch {} };

const TRIAL = "trial_submissions";
export function addTrialSubmission(s) {
  try {
    const list = JSON.parse(localStorage.getItem(TRIAL) || "[]");
    list.push(s);
    localStorage.setItem(TRIAL, JSON.stringify(list.slice(-30)));
  } catch {}
}
export function takeTrialSubmissions() {
  try {
    const list = JSON.parse(localStorage.getItem(TRIAL) || "[]");
    localStorage.removeItem(TRIAL);
    return list;
  } catch { return []; }
}
