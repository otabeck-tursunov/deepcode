def soliq_hisobla(daromad):
    if daromad <= 1000:
        return 0
    if daromad <= 5000:
        return (daromad - 1000) // 10
    return 400 + (daromad - 5000) // 5
