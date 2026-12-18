def juft_noyob_soni(sonlar):
    soni = 0
    for son in set(sonlar):
        if son % 2 == 0:
            soni += 1
    return soni
