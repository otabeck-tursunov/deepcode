function juftToqAjrat(sonlar) {
  const juftlar = [];
  const toqlar = [];
  for (const son of sonlar) {
    if (son % 2 === 0) juftlar.push(son);
    else toqlar.push(son);
  }
  return [juftlar, toqlar];
}
