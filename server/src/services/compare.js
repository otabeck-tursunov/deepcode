// Brauzerdagi isSame bilan bir xil (client/src/lib/runner.js). Testda ikkalasi solishtiriladi.
export function isSame(a, b) {
  if (typeof a === "number" && typeof b === "number")
    return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  if (Array.isArray(a))
    return Array.isArray(b) && a.length === b.length && a.every((x, i) => isSame(x, b[i]));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && isSame(a[k], b[k]));
  }
  return a === b;
}

// input()/print() usuli: chop etilgan matn kutilgan javobga mosmi (server/compare.js va client/runner.js da bir xil)
export function matchOutput(out, expected) {
  const text = String(out).trim();
  if (typeof expected === "string") return text === expected;
  const parts = text ? text.split(/\s+/) : [];
  const want = Array.isArray(expected) ? expected : [expected];
  return parts.length === want.length && parts.every((part, i) => isSame(Number(part), want[i]));
}

// judge javobini solishtiradi. null — natija noaniq (navbatga qaytariladi).
// Har test uchun AYNAN bitta natija kelishi va hammasi to'g'ri bo'lishi shart.
export function evaluate(judged, tests) {
  const { status } = judged;
  if (status === "time_limit" || status === "memory_limit") return { status, detail: null };
  if (status === "output_limit") return { status: "runtime_error", detail: { reason: "output_limit" } };
  if (status === "runtime_error") return { status, detail: null };
  if (status !== "finished") return null;

  const results = (judged.results || []).filter((r) => r && r.type === "result");
  const byTest = new Map();
  for (const r of results) byTest.set(r.i, (byTest.get(r.i) || 0) + 1);
  const exact = results.length === tests.length && tests.every((_, i) => byTest.get(i) === 1);
  if (!exact) return { status: "runtime_error", detail: { reason: "bad_results" } };

  const sorted = [...results].sort((a, b) => a.i - b.i);
  for (const r of sorted) {
    const t = tests[r.i];
    const info = { testIndex: r.i, secret: !!t.secret, args: t.secret ? t.args : undefined };
    if (r.error || r.noFunction) return { status: "runtime_error", detail: { ...info, error: String(r.error).slice(0, 300), noFunction: !!r.noFunction } };
    if (typeof r.stdout === "string") {
      if (!matchOutput(r.stdout, t.expected)) return { status: "wrong_answer", detail: info };
      continue;
    }
    let value;
    try { value = r.json == null ? null : JSON.parse(r.json); } catch { return { status: "runtime_error", detail: { ...info, error: "bad json" } }; }
    if (!isSame(value, t.expected)) return { status: "wrong_answer", detail: info };
  }
  return { status: "accepted", detail: null };
}
