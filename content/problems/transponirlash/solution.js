function transponirlash(m) {
  if (m.length === 0) return [];
  const natija = [];
  for (let j = 0; j < m[0].length; j++) {
    const qator = [];
    for (let i = 0; i < m.length; i++) {
      qator.push(m[i][j]);
    }
    natija.push(qator);
  }
  return natija;
}
