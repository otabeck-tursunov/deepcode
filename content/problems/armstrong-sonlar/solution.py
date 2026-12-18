def armstrong_sonlar(n):
    soni = 0
    for son in range(1, n + 1):
        raqamlar = str(son)
        jami = 0
        for r in raqamlar:
            jami += int(r) ** len(raqamlar)
        if jami == son:
            soni += 1
    return soni
