function engUzunOsuvchiQism(sonlar) {
  if (sonlar.length === 0) return 0;
  const uzun = new Array(sonlar.length).fill(1);
  let eng = 1;
  for (let i = 0; i < sonlar.length; i++) {
    for (let j = 0; j < i; j++) {
      if (sonlar[j] < sonlar[i] && uzun[j] + 1 > uzun[i]) uzun[i] = uzun[j] + 1;
    }
    if (uzun[i] > eng) eng = uzun[i];
  }
  return eng;
}
