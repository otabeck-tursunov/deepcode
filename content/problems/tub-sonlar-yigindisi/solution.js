function tubMi(son) {
  if (son < 2) return false;
  for (let i = 2; i * i <= son; i++) {
    if (son % i === 0) return false;
  }
  return true;
}

function tubSonlarYigindisi(n) {
  let yigindi = 0;
  for (let son = 2; son <= n; son++) {
    if (tubMi(son)) yigindi += son;
  }
  return yigindi;
}
