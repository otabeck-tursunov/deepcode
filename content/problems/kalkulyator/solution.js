function qosh(a, b) {
  return a + b;
}

function ayir(a, b) {
  return a - b;
}

function kopaytir(a, b) {
  return a * b;
}

function bol(a, b) {
  if (b === 0) return null;
  return a / b;
}

function kalkulyator(ifoda) {
  const bolaklar = ifoda.split(" ");
  const a = Number(bolaklar[0]);
  const amal = bolaklar[1];
  const b = Number(bolaklar[2]);
  if (amal === "+") return qosh(a, b);
  if (amal === "-") return ayir(a, b);
  if (amal === "*") return kopaytir(a, b);
  return bol(a, b);
}
