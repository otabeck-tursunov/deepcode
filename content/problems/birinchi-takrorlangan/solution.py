def birinchi_takrorlangan(sonlar):
    korilgan = set()
    for son in sonlar:
        if son in korilgan:
            return son
        korilgan.add(son)
    return None
