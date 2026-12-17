function matritsaYigindisi(m) {
  let yigindi = 0;
  for (const qator of m) {
    for (const son of qator) {
      yigindi += son;
    }
  }
  return yigindi;
}
