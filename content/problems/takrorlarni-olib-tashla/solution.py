def takrorlarni_olib_tashla(sonlar):
    natija = []
    for son in sonlar:
        if son not in natija:
            natija.append(son)
    return natija
