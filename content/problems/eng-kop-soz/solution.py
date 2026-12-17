def eng_kop_soz(matn):
    if matn == "":
        return ""
    sozlar = matn.split(" ")
    soni = {}
    for soz in sozlar:
        soni[soz] = soni.get(soz, 0) + 1
    eng = ""
    eng_soni = 0
    for soz in sozlar:
        if soni[soz] > eng_soni:
            eng = soz
            eng_soni = soni[soz]
    return eng
