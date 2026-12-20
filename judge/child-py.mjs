import { loadPyodide } from "./node_modules/pyodide/pyodide.mjs";
const { code, fn, args, io } = JSON.parse(await new Response(Deno.stdin.readable).text());
const stdout = Deno.stdout, enc = new TextEncoder();
const emit = (o) => stdout.writeSync(enc.encode(JSON.stringify(o) + "\n"));
const py = await loadPyodide({ indexURL: import.meta.dirname + "/node_modules/pyodide/", stdout: () => {}, stderr: () => {} });
py.runPython(`
import io, json, sys
def __run(code, fn, args_json, io_mode=False):
    try:
        args = json.loads(args_json)
        ns = {"__name__": "__main__" if io_mode else "solution"}
        printed = ""
        if io_mode:
            lines = [str(a) for a in args]
            def _input(prompt=""):
                if not lines:
                    raise EOFError("kirish tugadi")
                return lines.pop(0)
            ns["input"] = _input
            buf, old = io.StringIO(), sys.stdout
            sys.stdout = buf
            try:
                exec(compile(code, "solution.py", "exec"), ns)
            finally:
                sys.stdout = old
            printed = buf.getvalue()[:10000]
        else:
            exec(compile(code, "solution.py", "exec"), ns)
        solve = ns.get(fn)
        if not callable(solve) and not printed.strip():
            return json.dumps({"noFunction": True, "error": fn})
        value = solve(*json.loads(args_json)) if callable(solve) else None
        if value is None and printed.strip():
            return json.dumps({"stdout": printed})
        return json.dumps({"json": None if value is None else json.dumps(value, allow_nan=False)})
    except BaseException as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}"[:500]})
`);
const run = py.globals.get("__run");
// Foydalanuvchi kodi natijani soxtalashtira olmasligi uchun Deno global'ini yashiramiz.
delete globalThis.Deno;
args.forEach((a, i) => {
  emit({ type: "start", i });
  emit({ type: "result", i, ...JSON.parse(run(code, fn, JSON.stringify(a), !!io)) });
});
emit({ type: "done" });
