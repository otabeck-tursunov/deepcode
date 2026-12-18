def sozlar_tartibini_teskarila(matn):
    if matn == "":
        return ""
    sozlar = matn.split(" ")
    sozlar.reverse()
    return " ".join(sozlar)
