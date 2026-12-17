function oyKunlari(oy, yil) {
  if (oy === 2) {
    if (yil % 400 === 0) return 29;
    if (yil % 100 === 0) return 28;
    if (yil % 4 === 0) return 29;
    return 28;
  }
  if (oy === 4 || oy === 6 || oy === 9 || oy === 11) return 30;
  return 31;
}
