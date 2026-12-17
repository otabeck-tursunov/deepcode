function ustunlarYigindisi(m) {
  if (m.length === 0) return [];
  const natija = [];
  for (let j = 0; j < m[0].length; j++) {
    let yigindi = 0;
    for (let i = 0; i < m.length; i++) {
      yigindi += m[i][j];
    }
    natija.push(yigindi);
  }
  return natija;
}
