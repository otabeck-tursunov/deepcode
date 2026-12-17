function qatorlarYigindisi(m) {
  const natija = [];
  for (const qator of m) {
    let yigindi = 0;
    for (const son of qator) {
      yigindi += son;
    }
    natija.push(yigindi);
  }
  return natija;
}
