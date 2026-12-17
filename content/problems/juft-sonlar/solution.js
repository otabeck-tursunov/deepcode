function juftSonlar(sonlar) {
  const natija = [];
  for (const son of sonlar) {
    if (son % 2 === 0) natija.push(son);
  }
  return natija;
}
