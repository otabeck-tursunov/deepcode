function raqamlarKopaytmasi(n) {
  let k = 1;
  while (n > 0) {
    k *= n % 10;
    n = Math.floor(n / 10);
  }
  return k;
}
