function darajaRekursiv(a, n) {
  if (n === 0) return 1;
  return a * darajaRekursiv(a, n - 1);
}
