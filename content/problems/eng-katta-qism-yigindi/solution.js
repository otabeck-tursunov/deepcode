function engKattaQismYigindi(sonlar) {
  let joriy = sonlar[0];
  let engKatta = sonlar[0];
  for (let i = 1; i < sonlar.length; i++) {
    if (joriy < 0) joriy = sonlar[i];
    else joriy += sonlar[i];
    if (joriy > engKatta) engKatta = joriy;
  }
  return engKatta;
}
