function palindromMi(matn) {
  let toza = "";
  for (const belgi of matn.toLowerCase()) {
    if (belgi !== " ") toza += belgi;
  }
  let i = 0, j = toza.length - 1;
  while (i < j) {
    if (toza[i] !== toza[j]) return false;
    i++;
    j--;
  }
  return true;
}
