def bosh_harflar_soni(matn):
    soni = 0
    for belgi in matn:
        if "A" <= belgi <= "Z":
            soni += 1
    return soni
