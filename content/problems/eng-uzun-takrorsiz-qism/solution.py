def eng_uzun_takrorsiz_qism(matn):
    oxirgi = {}
    boshi = 0
    eng = 0
    for i, h in enumerate(matn):
        if h in oxirgi and oxirgi[h] >= boshi:
            boshi = oxirgi[h] + 1
        oxirgi[h] = i
        if i - boshi + 1 > eng:
            eng = i - boshi + 1
    return eng
