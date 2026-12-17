function matritsaniBurish(m) {
  const n = m.length;
  const natija = [];
  for (let j = 0; j < n; j++) {
    const qator = [];
    for (let i = n - 1; i >= 0; i--) {
      qator.push(m[i][j]);
    }
    natija.push(qator);
  }
  return natija;
}
