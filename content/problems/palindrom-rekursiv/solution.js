function palindromRekursiv(matn) {
  if (matn.length <= 1) return true;
  if (matn[0] !== matn[matn.length - 1]) return false;
  return palindromRekursiv(matn.slice(1, -1));
}
