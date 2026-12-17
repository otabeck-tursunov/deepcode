function darajagaOshir(son, daraja = 2) {
  let natija = 1;
  for (let i = 0; i < daraja; i++) {
    natija *= son;
  }
  return natija;
}
