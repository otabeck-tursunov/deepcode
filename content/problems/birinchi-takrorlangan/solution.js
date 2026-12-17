function birinchiTakrorlangan(sonlar) {
  const korilgan = new Set();
  for (const son of sonlar) {
    if (korilgan.has(son)) return son;
    korilgan.add(son);
  }
  return null;
}
