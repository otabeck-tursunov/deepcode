def faktorial_rekursiv(n):
    if n == 0:
        return 1
    return n * faktorial_rekursiv(n - 1)
