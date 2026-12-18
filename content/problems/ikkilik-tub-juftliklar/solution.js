function tubMi(son) {
  if (son < 2) return false;
  for (let i = 2; i * i <= son; i++) {
    if (son % i === 0) return false;
  }
  return true;
}

function egizakTublar(n) {
  let soni = 0;
  for (let p = 2; p <= n - 2; p++) {
    if (tubMi(p) && tubMi(p + 2)) soni++;
  }
  return soni;
}
