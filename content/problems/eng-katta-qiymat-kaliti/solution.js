function engKattaQiymatKaliti(lugat) {
  let engKalit = null;
  for (const kalit in lugat) {
    if (engKalit === null || lugat[kalit] > lugat[engKalit]) engKalit = kalit;
  }
  return engKalit;
}
