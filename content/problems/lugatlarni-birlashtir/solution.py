def lugatlarni_birlashtir(a, b):
    natija = {}
    for k in a:
        natija[k] = a[k]
    for k in b:
        natija[k] = b[k]
    return natija
