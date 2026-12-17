function yigindiRekursiv(n) {
  if (n === 0) return 0;
  return n + yigindiRekursiv(n - 1);
}
