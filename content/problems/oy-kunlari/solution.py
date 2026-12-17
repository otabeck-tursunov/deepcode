def oy_kunlari(oy, yil):
    if oy == 2:
        if yil % 400 == 0:
            return 29
        if yil % 100 == 0:
            return 28
        if yil % 4 == 0:
            return 29
        return 28
    if oy == 4 or oy == 6 or oy == 9 or oy == 11:
        return 30
    return 31
