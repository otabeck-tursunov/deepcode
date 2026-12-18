def raqamlar_kopaytmasi(n):
    k = 1
    while n > 0:
        k *= n % 10
        n //= 10
    return k
