function nChiTubSon(n) {
  let topildi = 0;
  let son = 1;
  while (topildi < n) {
    son++;
    let tub = true;
    for (let i = 2; i * i <= son; i++) {
      if (son % i === 0) {
        tub = false;
        break;
      }
    }
    if (tub) topildi++;
  }
  return son;
}
