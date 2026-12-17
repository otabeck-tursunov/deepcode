function anagrammaMi(a, b) {
  const tozala = (matn) => {
    const harflar = [];
    for (const belgi of matn.toLowerCase()) {
      if (belgi !== " ") harflar.push(belgi);
    }
    return harflar.sort().join("");
  };
  return tozala(a) === tozala(b);
}
