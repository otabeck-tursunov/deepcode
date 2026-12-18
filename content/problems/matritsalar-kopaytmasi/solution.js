function matritsalarKopaytmasi(a, b) {
  const n = a.length;
  const m = b.length;
  const k = b[0].length;
  const natija = [];
  for (let i = 0; i < n; i++) {
    const qator = [];
    for (let j = 0; j < k; j++) {
      let yigindi = 0;
      for (let t = 0; t < m; t++) {
        yigindi += a[i][t] * b[t][j];
      }
      qator.push(yigindi);
    }
    natija.push(qator);
  }
  return natija;
}
