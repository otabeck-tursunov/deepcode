def palindrom_rekursiv(matn):
    if len(matn) <= 1:
        return True
    if matn[0] != matn[-1]:
        return False
    return palindrom_rekursiv(matn[1:-1])
