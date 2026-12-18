def qism_yigindi_soni(sonlar, maqsad):
    def sana(i, qoldi):
        if qoldi == 0:
            return 1
        if i == len(sonlar) or qoldi < 0:
            return 0
        return sana(i + 1, qoldi - sonlar[i]) + sana(i + 1, qoldi)
    return sana(0, maqsad)
