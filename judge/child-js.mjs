const { code, fn, args, io } = JSON.parse(await new Response(Deno.stdin.readable).text());
const stdout = Deno.stdout, enc = new TextEncoder();
const emit = (o) => stdout.writeSync(enc.encode(JSON.stringify(o) + "\n"));
// Foydalanuvchi kodi natijani soxtalashtira olmasligi uchun Deno global'ini yashiramiz.
delete globalThis.Deno;
let out = "";
// Chop etilgan matn faqat input()/print() usuli yoqilgan masalalarda yig'iladi
const log = io
  ? (...xs) => { if (out.length < 10000) out += xs.map((x) => (typeof x === "string" ? x : x === undefined ? "undefined" : JSON.stringify(x))).join(" ") + "\n"; }
  : () => {};
const userConsole = { log, info: log, warn: log, error: log };
const source = `"use strict";\n${code}\n;return typeof ${fn} === "function" ? ${fn} : null;`;
args.forEach((a, i) => {
  emit({ type: "start", i });
  try {
    out = "";
    const lines = io ? a.map(String) : [];
    const input = () => {
      if (!lines.length) throw new Error("EOFError: kirish tugadi");
      return lines.shift();
    };
    const solve = io ? new Function("console", "input", source)(userConsole, input) : new Function("console", source)(userConsole);
    const printed = out;
    if (!solve && !printed.trim()) return emit({ type: "result", i, noFunction: true, error: fn });
    const value = solve ? solve(...structuredClone(a)) : undefined;
    if (value === undefined && printed.trim()) return emit({ type: "result", i, stdout: printed });
    emit({ type: "result", i, json: JSON.stringify(value) ?? null });
  } catch (e) {
    emit({ type: "result", i, error: String(e).slice(0, 500) });
  }
});
emit({ type: "done" });
