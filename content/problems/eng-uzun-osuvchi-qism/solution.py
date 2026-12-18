def eng_uzun_osuvchi_qism(sonlar):
    if len(sonlar) == 0:
        return 0
    uzun = [1] * len(sonlar)
    for i in range(len(sonlar)):
        for j in range(i):
            if sonlar[j] < sonlar[i] and uzun[j] + 1 > uzun[i]:
                uzun[i] = uzun[j] + 1
    return max(uzun)
