def ekub(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def ekub_ekuk(a, b):
    e = ekub(a, b)
    return [e, a * b // e]
