def royxat_yigindisi_rekursiv(sonlar):
    if len(sonlar) == 0:
        return 0
    return sonlar[0] + royxat_yigindisi_rekursiv(sonlar[1:])
