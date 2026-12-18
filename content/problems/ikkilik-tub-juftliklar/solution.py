def tub_mi(son):
    if son < 2:
        return False
    i = 2
    while i * i <= son:
        if son % i == 0:
            return False
        i += 1
    return True


def egizak_tublar(n):
    soni = 0
    for p in range(2, n - 1):
        if tub_mi(p) and tub_mi(p + 2):
            soni += 1
    return soni
