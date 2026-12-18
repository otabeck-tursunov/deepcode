function soliqHisobla(daromad) {
  if (daromad <= 1000) return 0;
  if (daromad <= 5000) return Math.floor((daromad - 1000) / 10);
  return 400 + Math.floor((daromad - 5000) / 5);
}
