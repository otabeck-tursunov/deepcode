function engUzunKetmaKetlik(sonlar) {
  const toplam = new Set(sonlar);
  let engUzun = 0;
  for (const son of toplam) {
    if (!toplam.has(son - 1)) {
      let uzunlik = 1;
      while (toplam.has(son + uzunlik)) uzunlik++;
      if (uzunlik > engUzun) engUzun = uzunlik;
    }
  }
  return engUzun;
}
