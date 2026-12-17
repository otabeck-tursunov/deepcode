function ketmaKetTakror(matn) {
  let engKatta = 0;
  let joriy = 0;
  let oldingi = null;
  for (const belgi of matn) {
    if (belgi === oldingi) joriy++;
    else joriy = 1;
    if (joriy > engKatta) engKatta = joriy;
    oldingi = belgi;
  }
  return engKatta;
}
