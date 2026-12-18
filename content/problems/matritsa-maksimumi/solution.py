def matritsa_maksimumi(m):
    eng = m[0][0]
    for qator in m:
        for son in qator:
            if son > eng:
                eng = son
    return eng
