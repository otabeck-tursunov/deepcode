function boshHarflarSoni(matn) {
  let soni = 0;
  for (const belgi of matn) {
    if (belgi >= "A" && belgi <= "Z") soni++;
  }
  return soni;
}
