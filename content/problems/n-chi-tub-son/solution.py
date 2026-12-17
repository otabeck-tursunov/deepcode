def n_chi_tub_son(n):
    topildi = 0
    son = 1
    while topildi < n:
        son += 1
        tub = True
        i = 2
        while i * i <= son:
            if son % i == 0:
                tub = False
                break
            i += 1
        if tub:
            topildi += 1
    return son
