function royxatniAylantirish(sonlar, k) {
  if (sonlar.length === 0) return [];
  k = k % sonlar.length;
  if (k === 0) return [...sonlar];
  return [...sonlar.slice(-k), ...sonlar.slice(0, -k)];
}
