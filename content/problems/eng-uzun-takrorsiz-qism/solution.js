function engUzunTakrorsizQism(matn) {
  const oxirgi = {};
  let boshi = 0;
  let eng = 0;
  for (let i = 0; i < matn.length; i++) {
    const h = matn[i];
    if (h in oxirgi && oxirgi[h] >= boshi) boshi = oxirgi[h] + 1;
    oxirgi[h] = i;
    if (i - boshi + 1 > eng) eng = i - boshi + 1;
  }
  return eng;
}
