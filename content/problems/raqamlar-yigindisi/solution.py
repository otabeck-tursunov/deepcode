def raqamlar_yigindisi(n):
    yigindi = 0
    while n > 0:
        yigindi += n % 10
        n = n // 10
    return yigindi
