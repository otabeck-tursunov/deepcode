def min_va_max(sonlar):
    eng_kichik = sonlar[0]
    eng_katta = sonlar[0]
    for son in sonlar:
        if son < eng_kichik:
            eng_kichik = son
        if son > eng_katta:
            eng_katta = son
    return [eng_kichik, eng_katta]
