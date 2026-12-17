def eng_kop_uchragan_son(sonlar):
    soni = {}
    for son in sonlar:
        soni[son] = soni.get(son, 0) + 1
    eng_son = sonlar[0]
    for son in sonlar:
        if soni[son] > soni[eng_son] or (soni[son] == soni[eng_son] and son < eng_son):
            eng_son = son
    return eng_son
