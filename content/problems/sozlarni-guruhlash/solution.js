function sozlarniGuruhlash(sozlar) {
  const guruhlar = {};
  for (const soz of sozlar) {
    const harf = soz[0];
    if (!(harf in guruhlar)) guruhlar[harf] = [];
    guruhlar[harf].push(soz);
  }
  return guruhlar;
}
