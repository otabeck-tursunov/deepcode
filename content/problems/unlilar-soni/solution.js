function unlilarSoni(matn) {
  let soni = 0;
  for (const belgi of matn.toLowerCase()) {
    if ("aeiou".includes(belgi)) soni++;
  }
  return soni;
}
