function hanoiYurishlari(n) {
  if (n === 0) return 0;
  return 2 * hanoiYurishlari(n - 1) + 1;
}
