function musbatlarSoni(sonlar) {
  let soni = 0;
  for (const son of sonlar) {
    if (son > 0) soni++;
  }
  return soni;
}
