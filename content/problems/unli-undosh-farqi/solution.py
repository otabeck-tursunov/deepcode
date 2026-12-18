def unli_undosh_farqi(matn):
    u = 0
    d = 0
    for h in matn:
        if h == " ":
            continue
        if h in "aeiou":
            u += 1
        else:
            d += 1
    return u - d
