function engKichikSon(sonlar) {
  let engKichik = sonlar[0];
  for (const son of sonlar) {
    if (son < engKichik) engKichik = son;
  }
  return engKichik;
}
