function royxatYigindisiRekursiv(sonlar) {
  if (sonlar.length === 0) return 0;
  return sonlar[0] + royxatYigindisiRekursiv(sonlar.slice(1));
}
