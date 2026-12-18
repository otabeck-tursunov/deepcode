def yon_diagonal_yigindisi(m):
    n = len(m)
    yigindi = 0
    for i in range(n):
        yigindi += m[i][n - 1 - i]
    return yigindi
