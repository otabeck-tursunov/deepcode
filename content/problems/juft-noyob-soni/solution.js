function juftNoyobSoni(sonlar) {
  let soni = 0;
  for (const son of new Set(sonlar)) {
    if (son % 2 === 0) soni++;
  }
  return soni;
}
