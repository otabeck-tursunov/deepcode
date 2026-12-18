function unliUndoshFarqi(matn) {
  let u = 0;
  let d = 0;
  for (const h of matn) {
    if (h === " ") continue;
    if ("aeiou".includes(h)) u++;
    else d++;
  }
  return u - d;
}
