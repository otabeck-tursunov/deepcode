def hanoi_yurishlari(n):
    if n == 0:
        return 0
    return 2 * hanoi_yurishlari(n - 1) + 1
