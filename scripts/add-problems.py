"""Yangi masalalar qo'shish:  python scripts/add-problems.py masalalar.py

`masalalar.py` ichida faqat add(...) chaqiruvlari bo'ladi. Misol:

add("uch-son-yigindisi", "Uch son yig'indisi", "asoslar", "easy", ["asoslar", "amallar"],
    "uch_son_yigindisi", "uchSonYigindisi", ["a", "b", "c"],
    "Shart matni.", ["1-maslahat.", "2-maslahat."], "Yechim izohi.",
    T(([1, 2, 3], "s"), ([4, 5, 6], "s"), ([0, 0, 0], "p"), ([1, 1, 1], "p"), ([9, 9, 9], "x"), ([-1, 1, 0], "x")),
    "def uch_son_yigindisi(a, b, c):\n    return a + b + c\n",
    "function uchSonYigindisi(a, b, c) {\n  return a + b + c;\n}\n",
    io=True)   # ixtiyoriy: input()/print() usuli ham qabul qilinadi (faqat sonli argumentlar)

Test turlari: s - namuna, p - oddiy, x - yashirin. Kutilgan javoblar Python yechimidan hisoblanadi,
JavaScript yechimini `npm run check:content` mustaqil tekshiradi. Mavjud slug o'zgartirilmaydi.
"""
import copy, glob, json, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "problems")
problems = []


def T(*items):
    return list(items)


def add(slug, title, step, diff, tags, py, js, params, statement, hints, expl, tests, sol_py, sol_js, sig_py=None, sig_js=None, io=False):
    problems.append(dict(locals()))


def write(folder, name, text):
    with open(os.path.join(folder, name), "w", encoding="utf8", newline="\n") as f:
        f.write(text)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf8") as f:
        exec(f.read(), {"add": add, "T": T})

    order, slugs = {}, set()
    for path in glob.glob(os.path.join(ROOT, "*", "problem.json")):
        with open(path, encoding="utf8") as f:
            j = json.load(f)
        key = (j["step"], j["difficulty"])
        order[key] = max(order.get(key, 0), j["order"])
        slugs.add(j["slug"])
    # Hech narsa yozmasdan avval hammasini tekshiramiz
    for p in problems:
        if p["slug"] in slugs:
            sys.exit(f"slug band: {p['slug']}")
        slugs.add(p["slug"])

    for p in problems:
        ns = {}
        exec(p["sol_py"], ns)
        tests = []
        for t in p["tests"]:
            # (argumentlar_ro'yxati, tur) yoki (arg1, arg2, ..., tur)
            args, kind = (t[0], t[1]) if len(t) == 2 else (list(t[:-1]), t[-1])
            item = {"args": args, "expected": ns[p["py"]](*copy.deepcopy(args))}
            if kind == "s":
                item["sample"] = True
            if kind == "x":
                item["secret"] = True
            tests.append(item)
        key = (p["step"], p["diff"])
        order[key] = order.get(key, 0) + 1
        meta = {"slug": p["slug"], "title": p["title"], "step": p["step"], "order": order[key], "difficulty": p["diff"],
                "tags": p["tags"], "fn": {"python": p["py"], "javascript": p["js"]}}
        if p["io"]:
            meta["io"] = True
        meta.update(timeLimitMs=2000, tests=tests)
        folder = os.path.join(ROOT, p["slug"])
        os.makedirs(folder)
        write(folder, "problem.json", json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
        write(folder, "statement.md", p["statement"] + "\n")
        write(folder, "hints.md", "\n\n---\n\n".join([p["hints"][0], p["hints"][1], p["expl"]]) + "\n")
        sig_py = p["sig_py"] or ", ".join(p["params"])
        sig_js = p["sig_js"] or ", ".join(p["params"])
        write(folder, "starter.py", f"def {p['py']}({sig_py}):\n    # Kodingizni shu yerga yozing\n    pass\n")
        write(folder, "starter.js", f"function {p['js']}({sig_js}) {{\n  // Kodingizni shu yerga yozing\n}}\n")
        write(folder, "solution.py", p["sol_py"])
        write(folder, "solution.js", p["sol_js"])
    print(f"{len(problems)} ta masala yozildi. Endi: npm run check:content")


main()
