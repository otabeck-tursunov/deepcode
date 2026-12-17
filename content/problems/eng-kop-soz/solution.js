function engKopSoz(matn) {
  if (matn === "") return "";
  const sozlar = matn.split(" ");
  const soni = {};
  for (const soz of sozlar) {
    soni[soz] = (soni[soz] || 0) + 1;
  }
  let eng = "";
  let engSoni = 0;
  for (const soz of sozlar) {
    if (soni[soz] > engSoni) {
      eng = soz;
      engSoni = soni[soz];
    }
  }
  return eng;
}
