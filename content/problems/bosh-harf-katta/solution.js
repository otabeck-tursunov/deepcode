function boshHarfKatta(matn) {
  if (matn === "") return "";
  const sozlar = matn.split(" ");
  const natija = [];
  for (const soz of sozlar) {
    natija.push(soz.slice(0, 1).toUpperCase() + soz.slice(1).toLowerCase());
  }
  return natija.join(" ");
}
