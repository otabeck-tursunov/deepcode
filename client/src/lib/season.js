// Yangi yil bezagi: har yili 15-dekabrdan 15-yanvargacha (Toshkent vaqti), keyin o'zi yo'qoladi.
const tashkent = (now) => new Date(now.getTime() + 5 * 3600_000); // Toshkent: UTC+5

// Bezak mavsumida bo'lsa kutib olinayotgan yilni, aks holda null qaytaradi
export function newYear(now = new Date()) {
  const d = tashkent(now);
  const month = d.getUTCMonth() + 1, day = d.getUTCDate();
  if (month === 12 && day >= 15) return d.getUTCFullYear() + 1;
  if (month === 1 && day <= 15) return d.getUTCFullYear();
  return null;
}
