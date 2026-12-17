def tub_mi(son):
    if son < 2:
        return False
    i = 2
    while i * i <= son:
        if son % i == 0:
            return False
        i += 1
    return True


def tub_sonlar_yigindisi(n):
    yigindi = 0
    for son in range(2, n + 1):
        if tub_mi(son):
            yigindi += son
    return yigindi
