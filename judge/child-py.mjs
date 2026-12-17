import { loadPyodide } from "./node_modules/pyodide/pyodide.mjs";
const { code, fn, args } = JSON.parse(await new Response(Deno.stdin.readable).text());
const stdout = Deno.stdout, enc = new TextEncoder();
const emit = (o) => stdout.writeSync(enc.encode(JSON.stringify(o) + "\n"));
const py = await loadPyodide({ indexURL: import.meta.dirname + "/node_modules/pyodide/", stdout: () => {}, stderr: () => {} });
py.runPython(`
import json
def __run(code, fn, args_json):
    try:
        ns = {"__name__": "solution"}
        exec(compile(code, "solution.py", "exec"), ns)
        solve = ns.get(fn)
        if not callable(solve):
            return json.dumps({"noFunction": True, "error": fn})
        value = solve(*json.loads(args_json))
        return json.dumps({"json": None if value is None else json.dumps(value, allow_nan=False)})
    except BaseException as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}"[:500]})
`);
const run = py.globals.get("__run");
// Foydalanuvchi kodi natijani soxtalashtira olmasligi uchun Deno global'ini yashiramiz.
delete globalThis.Deno;
args.forEach((a, i) => {
  emit({ type: "start", i });
  emit({ type: "result", i, ...JSON.parse(run(code, fn, JSON.stringify(a))) });
});
emit({ type: "done" });
