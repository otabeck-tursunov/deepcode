function uchburchakTuri(a, b, c) {
  if (a + b <= c || a + c <= b || b + c <= a) return "uchburchak emas";
  if (a === b && b === c) return "teng tomonli";
  if (a === b || b === c || a === c) return "teng yonli";
  return "turli tomonli";
}
