function fibonachchiRekursiv(n, eslab = {}) {
  if (n < 2) return n;
  if (!(n in eslab)) {
    eslab[n] = fibonachchiRekursiv(n - 1, eslab) + fibonachchiRekursiv(n - 2, eslab);
  }
  return eslab[n];
}
