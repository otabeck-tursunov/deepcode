def sekunddan_vaqtga(sekund):
    s = sekund // 3600
    d = sekund % 3600 // 60
    c = sekund % 60
    return str(s).zfill(2) + ":" + str(d).zfill(2) + ":" + str(c).zfill(2)
