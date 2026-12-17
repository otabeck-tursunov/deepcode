function royxatdanLugat(kalitlar, qiymatlar) {
  const natija = {};
  for (let i = 0; i < kalitlar.length; i++) {
    natija[kalitlar[i]] = qiymatlar[i];
  }
  return natija;
}
