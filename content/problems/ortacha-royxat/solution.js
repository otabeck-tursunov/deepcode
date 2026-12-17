function ortachaRoyxat(sonlar) {
  let yigindi = 0;
  for (const son of sonlar) {
    yigindi += son;
  }
  return yigindi / sonlar.length;
}
