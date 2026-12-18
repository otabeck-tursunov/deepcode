def raqamlar_yigindisi_rekursiv(n):
    if n == 0:
        return 0
    return n % 10 + raqamlar_yigindisi_rekursiv(n // 10)
