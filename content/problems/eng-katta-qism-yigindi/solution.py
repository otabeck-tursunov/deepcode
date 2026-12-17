def eng_katta_qism_yigindi(sonlar):
    joriy = sonlar[0]
    eng_katta = sonlar[0]
    for i in range(1, len(sonlar)):
        if joriy < 0:
            joriy = sonlar[i]
        else:
            joriy += sonlar[i]
        if joriy > eng_katta:
            eng_katta = joriy
    return eng_katta
