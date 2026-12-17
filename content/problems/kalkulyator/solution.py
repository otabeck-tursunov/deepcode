def qosh(a, b):
    return a + b


def ayir(a, b):
    return a - b


def kopaytir(a, b):
    return a * b


def bol(a, b):
    if b == 0:
        return None
    return a / b


def kalkulyator(ifoda):
    bolaklar = ifoda.split(" ")
    a = int(bolaklar[0])
    amal = bolaklar[1]
    b = int(bolaklar[2])
    if amal == "+":
        return qosh(a, b)
    if amal == "-":
        return ayir(a, b)
    if amal == "*":
        return kopaytir(a, b)
    return bol(a, b)
