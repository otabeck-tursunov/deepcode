def matritsani_burish(m):
    n = len(m)
    natija = []
    for j in range(n):
        qator = []
        for i in range(n - 1, -1, -1):
            qator.append(m[i][j])
        natija.append(qator)
    return natija
