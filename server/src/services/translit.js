const CYR = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"j",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",щ:"sh",ъ:"",ы:"i",ь:"",э:"e",ю:"yu",я:"ya",ў:"o",қ:"q",ғ:"g",ҳ:"h" };
export function toLogin(name) {
  let s = String(name).trim().toLowerCase().replace(/[ʻʼ’‘`'´]/g, "");
  s = s.replace(/ш/g, "sh").replace(/ч/g, "ch");
  s = [...s].map((c) => (c in CYR ? CYR[c] : c)).join("");
  s = s.replace(/o'|g'/g, (m) => m[0]).replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "");
  return s.slice(0, 24) || "foydalanuvchi";
}
