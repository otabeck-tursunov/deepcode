def yigindi_juftliklari(sonlar, maqsad):
    toplam = set(sonlar)
    soni = 0
    for a in toplam:
        b = maqsad - a
        if a < b and b in toplam:
            soni += 1
    return soni
