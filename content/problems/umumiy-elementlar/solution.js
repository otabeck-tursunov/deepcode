function umumiyElementlar(a, b) {
  const bTop = new Set(b);
  return [...new Set(a)].filter((x) => bTop.has(x)).sort((x, y) => x - y);
}
