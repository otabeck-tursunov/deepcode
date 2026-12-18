def ikki_yigindi_indekslari(sonlar, maqsad):
    korilgan = {}
    for j in range(len(sonlar)):
        kerak = maqsad - sonlar[j]
        if kerak in korilgan:
            return [korilgan[kerak], j]
        korilgan[sonlar[j]] = j
    return None
