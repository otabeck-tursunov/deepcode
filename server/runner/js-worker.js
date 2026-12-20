self.onmessage = ({ data }) => {
  const { code, fn, tests, io } = data;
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
      // io: har bir kirish qiymati alohida qator, input() ularni navbat bilan beradi
      const lines = io ? test.args.map(String) : [];
      const input = () => {
        if (!lines.length) throw new Error("EOFError: kirish tugadi");
        return lines.shift();
      };
      const solve = io ? new Function("console", "input", source)(userConsole, input) : new Function("console", source)(userConsole);
      const printed = io ? out : "";
      if (!solve && !printed.trim()) return self.postMessage({ type: "result", i, noFunction: true, error: fn, out });
      const value = solve ? solve(...structuredClone(test.args)) : undefined;
      if (value === undefined && printed.trim()) return self.postMessage({ type: "result", i, stdout: printed, out: "" });
      self.postMessage({ type: "result", i, json: JSON.stringify(value) ?? null, out });
    } catch (e) {
      self.postMessage({ type: "result", i, error: String(e), line: lineOf(e), out });
    }
  });
  self.postMessage({ type: "done" });
};
