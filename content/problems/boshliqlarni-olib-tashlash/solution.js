function boshliqlarniOlibTashlash(matn) {
  let natija = "";
  for (const belgi of matn) {
    if (belgi !== " ") natija += belgi;
  }
  return natija;
}
