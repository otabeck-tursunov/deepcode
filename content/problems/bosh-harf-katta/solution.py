def bosh_harf_katta(matn):
    if matn == "":
        return ""
    sozlar = matn.split(" ")
    natija = []
    for soz in sozlar:
        natija.append(soz[:1].upper() + soz[1:].lower())
    return " ".join(natija)
