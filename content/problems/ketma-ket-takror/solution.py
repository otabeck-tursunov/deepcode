def ketma_ket_takror(matn):
    eng_katta = 0
    joriy = 0
    oldingi = None
    for belgi in matn:
        if belgi == oldingi:
            joriy += 1
        else:
            joriy = 1
        if joriy > eng_katta:
            eng_katta = joriy
        oldingi = belgi
    return eng_katta
