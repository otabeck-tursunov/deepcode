def eng_uzun_ketma_ketlik(sonlar):
    toplam = set(sonlar)
    eng_uzun = 0
    for son in toplam:
        if son - 1 not in toplam:
            uzunlik = 1
            while son + uzunlik in toplam:
                uzunlik += 1
            if uzunlik > eng_uzun:
                eng_uzun = uzunlik
    return eng_uzun
