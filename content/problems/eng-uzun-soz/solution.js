function engUzunSoz(sozlar) {
  let engUzun = "";
  for (const soz of sozlar) {
    if (soz.length > engUzun.length) engUzun = soz;
  }
  return engUzun;
}
