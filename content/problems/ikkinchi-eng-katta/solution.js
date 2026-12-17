function ikkinchiEngKatta(sonlar) {
  let birinchi = null;
  let ikkinchi = null;
  for (const son of sonlar) {
    if (birinchi === null || son > birinchi) {
      ikkinchi = birinchi;
      birinchi = son;
    } else if (son !== birinchi && (ikkinchi === null || son > ikkinchi)) {
      ikkinchi = son;
    }
  }
  return ikkinchi;
}
