function lugatlarniBirlashtir(a, b) {
  const natija = {};
  for (const k in a) natija[k] = a[k];
  for (const k in b) natija[k] = b[k];
  return natija;
}
