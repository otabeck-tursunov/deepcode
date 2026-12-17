function matnniSiqish(matn) {
  if (matn === "") return "";
  let natija = "";
  let belgi = matn[0];
  let soni = 1;
  for (let i = 1; i < matn.length; i++) {
    if (matn[i] === belgi) {
      soni++;
    } else {
      natija += belgi + soni;
      belgi = matn[i];
      soni = 1;
    }
  }
  natija += belgi + soni;
  return natija;
}
