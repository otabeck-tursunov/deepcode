def ikkita_son_yigindisi(sonlar, maqsad):
    for i in range(len(sonlar)):
        for j in range(i + 1, len(sonlar)):
            if sonlar[i] + sonlar[j] == maqsad:
                return [i, j]
    return []
