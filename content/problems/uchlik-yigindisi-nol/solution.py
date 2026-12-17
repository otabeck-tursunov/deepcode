def uchlik_yigindisi_nol(sonlar):
    s = sorted(sonlar)
    topilgan = set()
    for i in range(len(s)):
        for j in range(i + 1, len(s)):
            for k in range(j + 1, len(s)):
                if s[i] + s[j] + s[k] == 0:
                    topilgan.add((s[i], s[j], s[k]))
    return len(topilgan)
