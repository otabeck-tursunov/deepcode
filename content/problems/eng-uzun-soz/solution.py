def eng_uzun_soz(sozlar):
    eng_uzun = ""
    for soz in sozlar:
        if len(soz) > len(eng_uzun):
            eng_uzun = soz
    return eng_uzun
