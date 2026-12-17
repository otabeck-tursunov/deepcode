def qatorlar_yigindisi(m):
    natija = []
    for qator in m:
        yigindi = 0
        for son in qator:
            yigindi += son
        natija.append(yigindi)
    return natija
