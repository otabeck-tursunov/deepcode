import { loadPyodide } from "/pyodide/314.0.8/pyodide.mjs";

const HARNESS = `
import json, io, sys, traceback

def __run(code, fn, args_json, io_mode=False):
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    try:
        args = json.loads(args_json)
        ns = {"__name__": "__main__" if io_mode else "solution"}
        if io_mode:
            # Har bir kirish qiymati alohida qator, input() ularni navbat bilan beradi
            lines = [str(a) for a in args]
            def _input(prompt=""):
                if not lines:
                    raise EOFError("kirish tugadi")
                return lines.pop(0)
            ns["input"] = _input
        exec(compile(code, "solution.py", "exec"), ns)
        printed = buf.getvalue()[:10000] if io_mode else ""
        solve = ns.get(fn)
        if not callable(solve) and not printed.strip():
            return json.dumps({"noFunction": True, "error": fn})
        value = solve(*json.loads(args_json)) if callable(solve) else None
        if value is None and printed.strip():
            return json.dumps({"stdout": printed, "out": ""})
        text = None if value is None else json.dumps(value, allow_nan=False)
        return json.dumps({"json": text, "out": buf.getvalue()[:10000]})
    except BaseException as e:
        frames = [x for x in traceback.extract_tb(e.__traceback__) if x.filename == "solution.py"]
        line = frames[-1].lineno if frames else getattr(e, "lineno", None)
        return json.dumps({"error": f"{type(e).__name__}: {e}", "line": line, "out": buf.getvalue()[:10000]})
    finally:
        sys.stdout = old
`;

const ready = loadPyodide({ indexURL: "/pyodide/314.0.8/" }).then((py) => {
  py.runPython(HARNESS);
  self.postMessage({ type: "ready" });
  return py.globals.get("__run");
});

self.onmessage = async ({ data }) => {
  const run = await ready;
  data.tests.forEach((test, i) => {
    self.postMessage({ type: "start", i });
    const result = JSON.parse(run(data.code, data.fn, JSON.stringify(test.args), !!data.io));
    self.postMessage({ type: "result", i, ...result });
  });
  self.postMessage({ type: "done" });
};
