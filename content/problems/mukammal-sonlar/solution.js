function boluvchilarYigindisi(n) {
  if (n < 2) return 0;
  let yigindi = 1;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) {
      yigindi += i;
      if (i !== n / i) yigindi += n / i;
    }
  }
  return yigindi;
}

function mukammalSonlar(n) {
  let soni = 0;
  for (let son = 2; son <= n; son++) {
    if (boluvchilarYigindisi(son) === son) soni++;
  }
  return soni;
}
