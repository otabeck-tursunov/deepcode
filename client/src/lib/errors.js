// Ko'p uchraydigan xatolarga o'zbekcha bir qatorlik izoh.
const RULES = [
  [/EOFError/, "Kirishda boshqa qiymat qolmadi: `input()` kerakidan ko'p chaqirilgan."],
  [/IndentationError/, "Qatorlar boshidagi bo'shliqlar (indent) noto'g'ri. Bir blok ichidagi qatorlar bir xil surilgan bo'lishi kerak."],
  [/SyntaxError/, "Yozuvda sintaksis xatosi bor: qavs, qo'shtirnoq yoki ikki nuqta (:) tushib qolgan bo'lishi mumkin."],
  [/NameError|ReferenceError/, "Noma'lum nom ishlatilgan. O'zgaruvchi yoki funksiya nomi to'g'ri yozilganini va oldin e'lon qilinganini tekshiring."],
  [/IndexError/, "Ro'yxatda bunday o'rin (indeks) yo'q. Indeks 0 dan boshlanadi va uzunlikdan kichik bo'lishi kerak."],
  [/KeyError/, "Lug'atda bunday kalit yo'q. Avval `in` bilan tekshiring."],
  [/RangeError/, "Qiymat ruxsat etilgan chegaradan chiqdi (masalan, juda chuqur rekursiya)."],
  [/TypeError/, "Tur mos kelmadi: masalan son bilan matnni qo'shish yoki mavjud bo'lmagan narsani chaqirish."],
];
export function explainError(text) {
  const hit = RULES.find(([re]) => re.test(text));
  return { uz: hit ? hit[1] : "Kod ishlash vaqtida xatoga uchradi.", original: text };
}
