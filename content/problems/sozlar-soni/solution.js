function sozlarSoni(matn) {
  let soni = 0;
  let oldingiBosh = true;
  for (const belgi of matn) {
    if (belgi !== " " && oldingiBosh) soni++;
    oldingiBosh = belgi === " ";
  }
  return soni;
}
