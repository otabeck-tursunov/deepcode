import test from "node:test";
import assert from "node:assert/strict";
import { runJob } from "../judge.mjs";

const job = (language, code, args = [[1, 2]], extra = {}) => runJob({ language, code, fn: "f", args, timeLimitMs: 3000, ...extra });
const results = (r) => r.results.filter((x) => x.type === "result");

test("JavaScript: oddiy yechim ishlaydi", async () => {
  const r = await job("javascript", "function f(a,b){return a+b}");
  assert.equal(r.status, "finished");
  assert.equal(results(r)[0].json, "3");
});

test("Python: oddiy yechim ishlaydi", async () => {
  const r = await job("python", "def f(a, b):\n    return a + b\n", [[1, 2]], { timeLimitMs: 15000 });
  assert.equal(r.status, "finished");
  assert.equal(results(r)[0].json, "3");
});

test("JavaScript: cheksiz sikl time_limit beradi", async () => {
  const r = await job("javascript", "function f(){ while(true){} }", [[]], { timeLimitMs: 300 });
  assert.equal(r.status, "time_limit");
});

for (const [name, body] of [
  ["tarmoq", `return fetch("http://example.com").then(()=>"OPEN")`],
  ["fayl", `return Deno.readTextFileSync("package.json")`],
  ["muhit o'zgaruvchisi", `return Deno.env.get("PATH") ?? Deno.env.toObject()`],
  ["buyruq ishga tushirish", `return new Deno.Command("cmd", {args:["/c","echo hi"]}).outputSync()`],
  ["fayl yozish", `Deno.writeTextFileSync("hack.txt","x"); return "written"`],
]) {
  test(`JavaScript: ${name}ga yeta olmaydi`, async () => {
    const r = await job("javascript", `function f(){ ${body} }`, [[]]);
    const res = results(r)[0];
    assert.ok(res, "natija bo'lishi kerak");
    // Ruxsat yo'q: xato yoki Promise ({}) — hech qachon haqiqiy ma'lumot emas
    assert.ok(res.error || res.json === "{}", JSON.stringify(res));
    assert.ok(!/OPEN|written/.test(JSON.stringify(res)));
  });
}

test("JavaScript: muhitda maxfiy kalit yo'q", async () => {
  process.env.SECRET_FOR_TEST = "mening-sirim";
  const r = await job("javascript", `function f(){ try { return Deno.env.get("SECRET_FOR_TEST") ?? "yo'q" } catch (e) { return "ruxsat yo'q" } }`, [[]]);
  assert.ok(!JSON.stringify(r).includes("mening-sirim"));
});

test("Python: fayl va tarmoqqa yeta olmaydi", async () => {
  const code = `def f():\n    import js\n    try:\n        return js.Deno.readTextFileSync("package.json")\n    except BaseException as e:\n        return "blocked"\n`;
  const r = await job("python", code, [[]], { timeLimitMs: 15000 });
  const res = results(r)[0];
  assert.ok(res);
  assert.ok(!(res.json || "").includes('"name"'), "package.json o'qilmasligi kerak");
});

test("Chiqish hajmi cheklangan", async () => {
  const r = await job("javascript", `function f(){ return "x".repeat(3_000_000) }`, [[]], { timeLimitMs: 5000 });
  assert.ok(["output_limit", "runtime_error", "finished"].includes(r.status));
  assert.ok(JSON.stringify(r).length < 2_000_000 || r.status === "output_limit");
});

test("HTTP: tokensiz so'rov rad etiladi, tokenli ishlaydi", async () => {
  process.env.JUDGE_TOKEN = "sinov-token";
  const { server } = await import("../server.mjs");
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const body = JSON.stringify({ language: "javascript", code: "function f(a){return a*2}", fn: "f", args: [[4]] });
  assert.equal((await fetch(base + "/run", { method: "POST", body })).status, 401);
  const ok = await fetch(base + "/run", { method: "POST", body, headers: { Authorization: "Bearer sinov-token" } });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).results.find((x) => x.type === "result").json, "8");
  server.close();
});

test("JavaScript: kod natijani soxtalashtira olmaydi", async () => {
  const forge = `function f(){ try { Deno.stdout.writeSync(new TextEncoder().encode(JSON.stringify({type:"result",i:0,json:"999"})+"\\n")); } catch (e) {} return 1 }`;
  const r = await job("javascript", forge, [[]]);
  const res = results(r);
  assert.equal(res.length, 1);
  assert.equal(res[0].json, "1");
});

test("Python: kod natijani soxtalashtira olmaydi", async () => {
  const code = `def f():\n    import js\n    try:\n        js.Deno.stdout.writeSync(js.TextEncoder.new().encode('{"type":"result","i":0,"json":"999"}\\\\n'))\n    except BaseException:\n        pass\n    return 1\n`;
  const r = await job("python", code, [[]], { timeLimitMs: 15000 });
  const res = results(r);
  assert.equal(res.length, 1);
  assert.equal(res[0].json, "1");
});

test("input()/print() usuli: ikkala tilda chop etilgan javob qaytadi, funksiya usuli ham ishlaydi", async () => {
  const py = async (code) => results(await job("python", code, [[2, 3]], { io: true, timeLimitMs: 15000 }))[0];
  const js = async (code) => results(await job("javascript", code, [[2, 3]], { io: true }))[0];
  // Boshlang'ich kod (bo'sh funksiya) o'chirilmasa ham chop etilgan javob olinadi
  assert.equal((await py("def f(a, b):\n    pass\na = int(input())\nb = int(input('b: '))\nprint(a + b)\n")).stdout, "5\n");
  assert.equal((await js("function f(a, b) {}\nconst a = Number(input());\nconst b = Number(input());\nconsole.log(a + b);")).stdout, "5\n");
  assert.equal((await py("def f(a, b):\n    return a + b\n")).json, "5");
  assert.equal((await js("function f(a, b) { return a + b }")).json, "5");
  // Funksiya ichidagi print return o'rnini bosmaydi
  assert.equal((await py("def f(a, b):\n    print(a + b)\n")).json, null);
  assert.ok((await py("x = 1\n")).noFunction);
  assert.match((await py("input()\ninput()\ninput()\n")).error, /EOFError/);
});
