def matnni_siqish(matn):
    if matn == "":
        return ""
    natija = ""
    belgi = matn[0]
    soni = 1
    for i in range(1, len(matn)):
        if matn[i] == belgi:
            soni += 1
        else:
            natija += belgi + str(soni)
            belgi = matn[i]
            soni = 1
    natija += belgi + str(soni)
    return natija
