function tubKopaytuvchilarSoni(n) {
  let soni = 0;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) {
      soni++;
      while (n % i === 0) n = n / i;
    }
  }
  if (n > 1) soni++;
  return soni;
}
