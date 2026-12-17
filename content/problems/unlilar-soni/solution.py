def unlilar_soni(matn):
    soni = 0
    for belgi in matn.lower():
        if belgi in "aeiou":
            soni += 1
    return soni
