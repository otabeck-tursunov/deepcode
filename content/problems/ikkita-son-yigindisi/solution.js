function ikkitaSonYigindisi(sonlar, maqsad) {
  for (let i = 0; i < sonlar.length; i++) {
    for (let j = i + 1; j < sonlar.length; j++) {
      if (sonlar[i] + sonlar[j] === maqsad) return [i, j];
    }
  }
  return [];
}
