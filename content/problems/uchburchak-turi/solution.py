def uchburchak_turi(a, b, c):
    if a + b <= c or a + c <= b or b + c <= a:
        return "uchburchak emas"
    if a == b and b == c:
        return "teng tomonli"
    if a == b or b == c or a == c:
        return "teng yonli"
    return "turli tomonli"
