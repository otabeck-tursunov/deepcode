function armstrongSonlar(n) {
  let soni = 0;
  for (let son = 1; son <= n; son++) {
    const raqamlar = String(son);
    let jami = 0;
    for (const r of raqamlar) {
      jami += Number(r) ** raqamlar.length;
    }
    if (jami === son) soni++;
  }
  return soni;
}
