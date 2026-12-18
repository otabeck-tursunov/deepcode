function raqamlarYigindisiRekursiv(n) {
  if (n === 0) return 0;
  return (n % 10) + raqamlarYigindisiRekursiv(Math.floor(n / 10));
}
