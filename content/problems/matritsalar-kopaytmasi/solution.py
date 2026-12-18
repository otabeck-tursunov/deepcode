def matritsalar_kopaytmasi(a, b):
    n = len(a)
    m = len(b)
    k = len(b[0])
    natija = []
    for i in range(n):
        qator = []
        for j in range(k):
            yigindi = 0
            for t in range(m):
                yigindi += a[i][t] * b[t][j]
            qator.append(yigindi)
        natija.append(qator)
    return natija
