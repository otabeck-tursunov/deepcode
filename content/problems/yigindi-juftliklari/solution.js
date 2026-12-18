function yigindiJuftliklari(sonlar, maqsad) {
  const toplam = new Set(sonlar);
  let soni = 0;
  for (const a of toplam) {
    const b = maqsad - a;
    if (a < b && toplam.has(b)) soni++;
  }
  return soni;
}
