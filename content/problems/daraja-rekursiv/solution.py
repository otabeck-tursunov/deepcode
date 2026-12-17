def daraja_rekursiv(a, n):
    if n == 0:
        return 1
    return a * daraja_rekursiv(a, n - 1)
