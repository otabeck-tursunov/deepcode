function sanaTogrimi(kun, oy, yil) {
  if (oy < 1 || oy > 12 || kun < 1) return false;
  const kabisa = (yil % 4 === 0 && yil % 100 !== 0) || yil % 400 === 0;
  const kunlar = [31, kabisa ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return kun <= kunlar[oy - 1];
}
