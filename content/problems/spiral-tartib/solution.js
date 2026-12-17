function spiralTartib(m) {
  if (m.length === 0) return [];
  const natija = [];
  let yuqori = 0;
  let past = m.length - 1;
  let chap = 0;
  let ong = m[0].length - 1;
  while (yuqori <= past && chap <= ong) {
    for (let j = chap; j <= ong; j++) natija.push(m[yuqori][j]);
    yuqori++;
    for (let i = yuqori; i <= past; i++) natija.push(m[i][ong]);
    ong--;
    if (yuqori <= past) {
      for (let j = ong; j >= chap; j--) natija.push(m[past][j]);
      past--;
    }
    if (chap <= ong) {
      for (let i = past; i >= yuqori; i--) natija.push(m[i][chap]);
      chap++;
    }
  }
  return natija;
}
