def sozlarni_guruhlash(sozlar):
    guruhlar = {}
    for soz in sozlar:
        harf = soz[0]
        if harf not in guruhlar:
            guruhlar[harf] = []
        guruhlar[harf].append(soz)
    return guruhlar
