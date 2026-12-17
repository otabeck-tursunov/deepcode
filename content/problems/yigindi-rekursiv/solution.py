def yigindi_rekursiv(n):
    if n == 0:
        return 0
    return n + yigindi_rekursiv(n - 1)
