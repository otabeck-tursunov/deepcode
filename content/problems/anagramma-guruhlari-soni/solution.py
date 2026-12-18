def anagramma_guruhlari_soni(sozlar):
    kalitlar = {}
    for soz in sozlar:
        kalit = "".join(sorted(soz))
        kalitlar[kalit] = True
    return len(kalitlar)
