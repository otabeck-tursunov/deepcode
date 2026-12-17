function teskariLugat(lugat) {
  const natija = {};
  for (const kalit in lugat) {
    natija[lugat[kalit]] = kalit;
  }
  return natija;
}
