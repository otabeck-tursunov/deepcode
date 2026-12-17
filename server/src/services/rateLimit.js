export function rateLimit({ windowMs, max, key = (req) => req.ip, message = "Juda ko'p urinish. Birozdan keyin qayta urining." }) {
  const hits = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.reset < now) hits.delete(k); }, windowMs).unref();
  return (req, res, next) => {
    const k = key(req), now = Date.now();
    let h = hits.get(k);
    if (!h || h.reset < now) hits.set(k, (h = { n: 0, reset: now + windowMs }));
    if (++h.n > max) return res.status(429).json({ error: message });
    next();
  };
}
