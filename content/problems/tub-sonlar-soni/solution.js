function tubSonlarSoni(n) {
  let soni = 0;
  for (let son = 2; son <= n; son++) {
    let tub = true;
    for (let i = 2; i * i <= son; i++) {
      if (son % i === 0) {
        tub = false;
        break;
      }
    }
    if (tub) soni++;
  }
  return soni;
}
