def anagramma_mi(a, b):
    def tozala(matn):
        harflar = []
        for belgi in matn.lower():
            if belgi != " ":
                harflar.append(belgi)
        harflar.sort()
        return harflar
    return tozala(a) == tozala(b)
