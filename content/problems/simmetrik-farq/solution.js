function simmetrikFarq(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  const natija = [];
  for (const x of A) if (!B.has(x)) natija.push(x);
  for (const x of B) if (!A.has(x)) natija.push(x);
  return natija.sort((x, y) => x - y);
}
