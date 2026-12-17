function juftSonlarYigindisi(n) {
  let yigindi = 0;
  for (let i = 1; i <= n; i++) {
    if (i % 2 === 0) yigindi += i;
  }
  return yigindi;
}
