function lugatYigindisi(lugat) {
  let yigindi = 0;
  for (const kalit in lugat) {
    yigindi += lugat[kalit];
  }
  return yigindi;
}
