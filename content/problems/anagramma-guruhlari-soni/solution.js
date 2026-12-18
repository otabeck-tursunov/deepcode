function anagrammaGuruhlariSoni(sozlar) {
  const kalitlar = {};
  for (const soz of sozlar) {
    const kalit = [...soz].sort().join("");
    kalitlar[kalit] = true;
  }
  return Object.keys(kalitlar).length;
}
