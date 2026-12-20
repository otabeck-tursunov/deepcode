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

export function createRunner(language) {
  let worker;
  let ready;

  const boot = () => {
    if (language === "javascript") {
      worker = new Worker("/runner/js-worker.js");
      ready = Promise.resolve();
      return;
    }
    worker = new Worker("/runner/py-worker.js", { type: "module" });
    const current = worker;
    ready = new Promise((resolve, reject) => {
      current.addEventListener("message", (e) => e.data.type === "ready" && resolve());
      current.addEventListener("error", () => reject(new Error("Python yuklanmadi")));
      // Tarmoq yoki CSP xatosida worker "error" bermasligi mumkin: abadiy kutib qolmaslik uchun
      setTimeout(() => reject(new Error("Python yuklanmadi (vaqt tugadi). Sahifani yangilab ko'ring.")), 45_000);
    });
    ready.catch(() => {});
  };
  boot();

  return {
    ready: () => ready,
    dispose: () => worker.terminate(),
    async run({ code, fn, tests, timeLimitMs, io = false }) {
      await ready;
      return new Promise((resolve) => {
        const results = [];
        let timer;
        const finish = (status) => {
          clearTimeout(timer);
          worker.onmessage = null;
          // JavaScript har safar toza worker oladi. Python faqat vaqt tugaganda qayta yuklanadi.
          if (language === "javascript" || status === "time_limit") {
            worker.terminate();
            boot();
          }
          resolve({ status, results });
        };
        worker.onmessage = ({ data }) => {
          clearTimeout(timer);
          if (data.type === "start") timer = setTimeout(() => finish("time_limit"), timeLimitMs);
          if (data.type === "result") {
            const printed = typeof data.stdout === "string";
            const value = printed ? data.stdout.trimEnd() : data.json == null ? null : JSON.parse(data.json);
            const same = printed ? matchOutput(data.stdout, tests[data.i].expected) : isSame(value, tests[data.i].expected);
            results.push({ ...data, value, passed: !data.error && same });
          }
          if (data.type === "done") {
            if (results.some((r) => r.error)) finish("runtime_error");
            else finish(results.every((r) => r.passed) ? "accepted" : "wrong_answer");
          }
        };
        // Kutilgan javoblar worker'ga yuborilmaydi
        worker.postMessage({ code, fn, io, tests: tests.map(({ args }) => ({ args })) });
      });
    },
  };
}
