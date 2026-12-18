def sana_togrimi(kun, oy, yil):
    if oy < 1 or oy > 12 or kun < 1:
        return False
    kabisa = (yil % 4 == 0 and yil % 100 != 0) or yil % 400 == 0
    kunlar = [31, 29 if kabisa else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    return kun <= kunlar[oy - 1]
