def diagonal_yigindisi(m):
    yigindi = 0
    for i in range(len(m)):
        yigindi += m[i][i]
    return yigindi
