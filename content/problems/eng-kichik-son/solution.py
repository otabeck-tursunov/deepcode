def eng_kichik_son(sonlar):
    eng_kichik = sonlar[0]
    for son in sonlar:
        if son < eng_kichik:
            eng_kichik = son
    return eng_kichik
