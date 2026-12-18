function ekub(a, b) {
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

function ekubEkuk(a, b) {
  const e = ekub(a, b);
  return [e, (a * b) / e];
}
