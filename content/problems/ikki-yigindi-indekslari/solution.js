function ikkiYigindiIndekslari(sonlar, maqsad) {
  const korilgan = {};
  for (let j = 0; j < sonlar.length; j++) {
    const kerak = maqsad - sonlar[j];
    if (kerak in korilgan) return [korilgan[kerak], j];
    korilgan[sonlar[j]] = j;
  }
  return null;
}
