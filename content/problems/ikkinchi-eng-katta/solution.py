def ikkinchi_eng_katta(sonlar):
    birinchi = None
    ikkinchi = None
    for son in sonlar:
        if birinchi is None or son > birinchi:
            ikkinchi = birinchi
            birinchi = son
        elif son != birinchi and (ikkinchi is None or son > ikkinchi):
            ikkinchi = son
    return ikkinchi
