def royxatni_aylantirish(sonlar, k):
    if len(sonlar) == 0:
        return []
    k = k % len(sonlar)
    if k == 0:
        return list(sonlar)
    return sonlar[-k:] + sonlar[:-k]
