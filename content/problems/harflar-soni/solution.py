def harflar_soni(matn):
    soni = {}
    for belgi in matn:
        if belgi in soni:
            soni[belgi] += 1
        else:
            soni[belgi] = 1
    return soni
