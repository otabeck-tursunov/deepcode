def boluvchilar_yigindisi(n):
    if n < 2:
        return 0
    yigindi = 1
    i = 2
    while i * i <= n:
        if n % i == 0:
            yigindi += i
            if i != n // i:
                yigindi += n // i
        i += 1
    return yigindi


def mukammal_sonlar(n):
    soni = 0
    for son in range(2, n + 1):
        if boluvchilar_yigindisi(son) == son:
            soni += 1
    return soni
