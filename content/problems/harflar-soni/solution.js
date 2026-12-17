function harflarSoni(matn) {
  const soni = {};
  for (const belgi of matn) {
    if (belgi in soni) soni[belgi] += 1;
    else soni[belgi] = 1;
  }
  return soni;
}
