function qismYigindiSoni(sonlar, maqsad) {
  function sana(i, qoldi) {
    if (qoldi === 0) return 1;
    if (i === sonlar.length || qoldi < 0) return 0;
    return sana(i + 1, qoldi - sonlar[i]) + sana(i + 1, qoldi);
  }
  return sana(0, maqsad);
}
