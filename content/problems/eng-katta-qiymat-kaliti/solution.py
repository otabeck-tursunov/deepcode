def eng_katta_qiymat_kaliti(lugat):
    eng_kalit = None
    for kalit in lugat:
        if eng_kalit is None or lugat[kalit] > lugat[eng_kalit]:
            eng_kalit = kalit
    return eng_kalit
