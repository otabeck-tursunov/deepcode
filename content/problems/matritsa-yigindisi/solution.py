def matritsa_yigindisi(m):
    yigindi = 0
    for qator in m:
        for son in qator:
            yigindi += son
    return yigindi
