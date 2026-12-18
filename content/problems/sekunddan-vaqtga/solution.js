function sekunddanVaqtga(sekund) {
  const s = Math.floor(sekund / 3600);
  const d = Math.floor((sekund % 3600) / 60);
  const c = sekund % 60;
  return String(s).padStart(2, "0") + ":" + String(d).padStart(2, "0") + ":" + String(c).padStart(2, "0");
}
