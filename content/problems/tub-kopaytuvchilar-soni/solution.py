def tub_kopaytuvchilar_soni(n):
    soni = 0
    i = 2
    while i * i <= n:
        if n % i == 0:
            soni += 1
            while n % i == 0:
                n //= i
        i += 1
    if n > 1:
        soni += 1
    return soni
