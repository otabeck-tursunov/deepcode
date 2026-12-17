function minVaMax(sonlar) {
  let engKichik = sonlar[0];
  let engKatta = sonlar[0];
  for (const son of sonlar) {
    if (son < engKichik) engKichik = son;
    if (son > engKatta) engKatta = son;
  }
  return [engKichik, engKatta];
}
