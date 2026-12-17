const { code, fn, args } = JSON.parse(await new Response(Deno.stdin.readable).text());
const stdout = Deno.stdout, enc = new TextEncoder();
const emit = (o) => stdout.writeSync(enc.encode(JSON.stringify(o) + "\n"));
// Foydalanuvchi kodi natijani soxtalashtira olmasligi uchun Deno global'ini yashiramiz.
delete globalThis.Deno;
const quiet = () => {};
const userConsole = { log: quiet, info: quiet, warn: quiet, error: quiet };
const source = `"use strict";\n${code}\n;return typeof ${fn} === "function" ? ${fn} : null;`;
args.forEach((a, i) => {
  emit({ type: "start", i });
  try {
    const solve = new Function("console", source)(userConsole);
    if (!solve) return emit({ type: "result", i, noFunction: true, error: fn });
    emit({ type: "result", i, json: JSON.stringify(solve(...a)) ?? null });
  } catch (e) {
    emit({ type: "result", i, error: String(e).slice(0, 500) });
  }
});
emit({ type: "done" });
