def palindrom_mi(matn):
    toza = ""
    for belgi in matn.lower():
        if belgi != " ":
            toza += belgi
    i, j = 0, len(toza) - 1
    while i < j:
        if toza[i] != toza[j]:
            return False
        i += 1
        j -= 1
    return True
