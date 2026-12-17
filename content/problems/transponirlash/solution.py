def transponirlash(m):
    if len(m) == 0:
        return []
    natija = []
    for j in range(len(m[0])):
        qator = []
        for i in range(len(m)):
            qator.append(m[i][j])
        natija.append(qator)
    return natija
