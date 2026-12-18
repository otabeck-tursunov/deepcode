function yonDiagonalYigindisi(m) {
  const n = m.length;
  let yigindi = 0;
  for (let i = 0; i < n; i++) {
    yigindi += m[i][n - 1 - i];
  }
  return yigindi;
}
