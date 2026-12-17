function sezarShifri(matn, k) {
  let natija = "";
  for (const belgi of matn) {
    if (belgi >= "a" && belgi <= "z") {
      natija += String.fromCharCode(((belgi.charCodeAt(0) - 97 + k) % 26) + 97);
    } else {
      natija += belgi;
    }
  }
  return natija;
}
