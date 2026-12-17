function takrorlarniOlibTashla(sonlar) {
  const natija = [];
  for (const son of sonlar) {
    if (!natija.includes(son)) natija.push(son);
  }
  return natija;
}
