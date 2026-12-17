function engKopUchraganSon(sonlar) {
  const soni = {};
  for (const son of sonlar) {
    soni[son] = (soni[son] || 0) + 1;
  }
  let engSon = sonlar[0];
  for (const son of sonlar) {
    if (soni[son] > soni[engSon] || (soni[son] === soni[engSon] && son < engSon)) engSon = son;
  }
  return engSon;
}
