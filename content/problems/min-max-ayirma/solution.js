function engKichik(sonlar) {
  let eng = sonlar[0];
  for (const son of sonlar) {
    if (son < eng) eng = son;
  }
  return eng;
}

function engKatta(sonlar) {
  let eng = sonlar[0];
  for (const son of sonlar) {
    if (son > eng) eng = son;
  }
  return eng;
}

function minMaxAyirma(sonlar) {
  return engKatta(sonlar) - engKichik(sonlar);
}
