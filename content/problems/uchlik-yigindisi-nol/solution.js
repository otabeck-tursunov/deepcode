function uchlikYigindisiNol(sonlar) {
  const s = [...sonlar].sort((x, y) => x - y);
  const topilgan = new Set();
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j < s.length; j++) {
      for (let k = j + 1; k < s.length; k++) {
        if (s[i] + s[j] + s[k] === 0) topilgan.add(`${s[i]},${s[j]},${s[k]}`);
      }
    }
  }
  return topilgan.size;
}
