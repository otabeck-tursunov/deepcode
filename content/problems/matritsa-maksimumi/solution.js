function matritsaMaksimumi(m) {
  let eng = m[0][0];
  for (const qator of m) {
    for (const son of qator) {
      if (son > eng) eng = son;
    }
  }
  return eng;
}
