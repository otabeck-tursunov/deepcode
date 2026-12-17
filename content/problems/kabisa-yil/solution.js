function kabisaYil(yil) {
  if (yil % 400 === 0) return true;
  if (yil % 100 === 0) return false;
  return yil % 4 === 0;
}
