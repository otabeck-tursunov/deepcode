def ustunlar_yigindisi(m):
    if len(m) == 0:
        return []
    natija = []
    for j in range(len(m[0])):
        yigindi = 0
        for i in range(len(m)):
            yigindi += m[i][j]
        natija.append(yigindi)
    return natija
