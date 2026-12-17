def fibonachchi_rekursiv(n, eslab=None):
    if eslab is None:
        eslab = {}
    if n < 2:
        return n
    if n not in eslab:
        eslab[n] = fibonachchi_rekursiv(n - 1, eslab) + fibonachchi_rekursiv(n - 2, eslab)
    return eslab[n]
