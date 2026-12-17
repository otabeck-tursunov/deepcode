def spiral_tartib(m):
    if len(m) == 0:
        return []
    natija = []
    yuqori = 0
    past = len(m) - 1
    chap = 0
    ong = len(m[0]) - 1
    while yuqori <= past and chap <= ong:
        for j in range(chap, ong + 1):
            natija.append(m[yuqori][j])
        yuqori += 1
        for i in range(yuqori, past + 1):
            natija.append(m[i][ong])
        ong -= 1
        if yuqori <= past:
            for j in range(ong, chap - 1, -1):
                natija.append(m[past][j])
            past -= 1
        if chap <= ong:
            for i in range(past, yuqori - 1, -1):
                natija.append(m[i][chap])
            chap += 1
    return natija
