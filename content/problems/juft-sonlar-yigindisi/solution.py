def juft_sonlar_yigindisi(n):
    yigindi = 0
    for i in range(1, n + 1):
        if i % 2 == 0:
            yigindi += i
    return yigindi
