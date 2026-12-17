function boluvchilarSoni(n) {
  let soni = 0;
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) soni++;
  }
  return soni;
}
