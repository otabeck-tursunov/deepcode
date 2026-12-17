def sezar_shifri(matn, k):
    natija = ""
    for belgi in matn:
        if "a" <= belgi <= "z":
            natija += chr((ord(belgi) - ord("a") + k) % 26 + ord("a"))
        else:
            natija += belgi
    return natija
