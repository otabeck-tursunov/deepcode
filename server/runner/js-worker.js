self.onmessage = ({ data }) => {
  const { code, fn, tests } = data;
  let out = "";
  const log = (...args) => {
    if (out.length < 10000)
      out += args.map((x) => (typeof x === "string" ? x : x === undefined ? "undefined" : JSON.stringify(x))).join(" ") + "\n";
  };
  const userConsole = { log, info: log, warn: log, error: log };

  // Kod har test uchun qaytadan yuklanadi: tashqaridagi o'zgaruvchi keyingi testga o'tib ketmaydi.
  // "start" yuklashdan oldin yuboriladi: cheksiz sikl funksiyadan tashqarida ham bo'lishi mumkin.
  const source = `"use strict";\n${code}\n;return typeof ${fn} === "function" ? ${fn} : null;`;
  // new Function sarlovhasi 2 qator + "use strict" 1 qator = foydalanuvchi kodi 4-qatordan boshlanadi
  const lineOf = (e) => {
    const m = /<anonymous>:(\d+):\d+/.exec(String(e && e.stack)) || /anonymous>:(\d+):\d+/.exec(String(e && e.stack));
    return m ? Math.max(1, Number(m[1]) - 3) : null;
  };
  tests.forEach((test, i) => {
    out = "";
    self.postMessage({ type: "start", i });
    try {
      const solve = new Function("console", source)(userConsole);
      if (!solve) return self.postMessage({ type: "result", i, noFunction: true, error: fn, out });
      const value = solve(...structuredClone(test.args));
      self.postMessage({ type: "result", i, json: JSON.stringify(value) ?? null, out });
    } catch (e) {
      self.postMessage({ type: "result", i, error: String(e), line: lineOf(e), out });
    }
  });
  self.postMessage({ type: "done" });
};
