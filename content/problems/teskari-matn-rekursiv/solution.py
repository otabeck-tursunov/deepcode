def teskari_matn_rekursiv(matn):
    if matn == "":
        return ""
    return teskari_matn_rekursiv(matn[1:]) + matn[0]
