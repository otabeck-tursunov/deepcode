def juft_toq_ajrat(sonlar):
    juftlar = []
    toqlar = []
    for son in sonlar:
        if son % 2 == 0:
            juftlar.append(son)
        else:
            toqlar.append(son)
    return [juftlar, toqlar]
