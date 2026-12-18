function sozlarTartibiniTeskarila(matn) {
  if (matn === "") return "";
  const sozlar = matn.split(" ");
  sozlar.reverse();
  return sozlar.join(" ");
}
