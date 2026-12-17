def ikki_royxatni_birlashtir(a, b):
    natija = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            natija.append(a[i])
            i += 1
        else:
            natija.append(b[j])
            j += 1
    while i < len(a):
        natija.append(a[i])
        i += 1
    while j < len(b):
        natija.append(b[j])
        j += 1
    return natija
