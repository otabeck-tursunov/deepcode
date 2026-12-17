def yigindi_va_ortacha(sonlar):
    yigindi = 0
    for son in sonlar:
        yigindi += son
    return [yigindi, yigindi / len(sonlar)]
