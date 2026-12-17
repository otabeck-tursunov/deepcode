function teskariMatnRekursiv(matn) {
  if (matn === "") return "";
  return teskariMatnRekursiv(matn.slice(1)) + matn[0];
}
