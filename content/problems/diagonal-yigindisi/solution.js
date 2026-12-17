function diagonalYigindisi(m) {
  let yigindi = 0;
  for (let i = 0; i < m.length; i++) {
    yigindi += m[i][i];
  }
  return yigindi;
}
