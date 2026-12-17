function raqamlarYigindisi(n) {
  let yigindi = 0;
  while (n > 0) {
    yigindi += n % 10;
    n = Math.floor(n / 10);
  }
  return yigindi;
}
