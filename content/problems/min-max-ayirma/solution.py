def eng_kichik(sonlar):
    eng = sonlar[0]
    for son in sonlar:
        if son < eng:
            eng = son
    return eng


def eng_katta(sonlar):
    eng = sonlar[0]
    for son in sonlar:
        if son > eng:
            eng = son
    return eng


def min_max_ayirma(sonlar):
    return eng_katta(sonlar) - eng_kichik(sonlar)
