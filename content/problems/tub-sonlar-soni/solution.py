def tub_sonlar_soni(n):
    soni = 0
    for son in range(2, n + 1):
        tub = True
        i = 2
        while i * i <= son:
            if son % i == 0:
                tub = False
                break
            i += 1
        if tub:
            soni += 1
    return soni
