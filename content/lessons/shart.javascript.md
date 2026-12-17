# Shart: dastur qaror qabul qiladi

Hozircha dasturimiz har safar bir xil yo'l bilan ketardi. Haqiqiy dasturlar esa vaziyatga qarab turlicha harakat qiladi: parol to'g'ri bo'lsa kiritadi, noto'g'ri bo'lsa rad etadi. Buning uchun shart operatori `if` ishlatiladi. Bu qadamda taqqoslash, mantiqiy amallar va chegara holatlarini o'rganamiz.

## Taqqoslash va if

Taqqoslash amallari javob sifatida `true` yoki `false` beradi: `===` teng, `!==` teng emas, `<` kichik, `>` katta, `<=` kichik yoki teng, `>=` katta yoki teng. Esda tuting: bitta `=` qiymat beradi, uchta `===` esa solishtiradi. Ikkita `==` ham bor, lekin u turlarni o'zgartirib solishtiradi va kutilmagan natija beradi, shuning uchun doim `===` ishlating. `if` dan keyin shart qavs ichida, bajariladigan qatorlar esa figurali qavs ichida yoziladi.

```javascript
const harorat = 31;
if (harorat > 30) {
  console.log("Issiq");
} else if (harorat > 15) {
  console.log("Iliq");
} else {
  console.log("Sovuq");
}
```

JavaScript shartlarni yuqoridan pastga tekshiradi va birinchi to'g'risini bajaradi, qolganlariga qaramaydi. `else if` — "aks holda, agar" degani, `else` esa hech biri to'g'ri kelmagan holat uchun.

## &&, || va !

Bir nechta shartni birlashtirish mumkin. `&&` ikkala shart to'g'ri bo'lsa, `||` kamida bittasi to'g'ri bo'lsa, `!` esa javobni teskarisiga o'giradi. Masalan, yosh 18 dan katta va hujjat bor bo'lsa, kirishga ruxsat beramiz.

```javascript
const yosh = 20;
const hujjat = true;
if (yosh >= 18 && hujjat) {
  console.log("Kirish mumkin");
}
if (!hujjat || yosh < 18) {
  console.log("Kirish mumkin emas");
}
```

Murakkab shartni qavs bilan ajratib yozish o'qishni osonlashtiradi. Shartning o'zi `true` yoki `false` bo'lgani uchun uni to'g'ridan-to'g'ri qaytarish ham mumkin: `return yosh >= 18;`.

## Chegara holatlari

Shart yozganda eng ko'p xato chegarada bo'ladi. `yosh > 18` va `yosh >= 18` bir-biridan faqat 18 yoshli odamda farq qiladi. Shuning uchun har doim chegaradagi qiymatlarni tekshiring: nol, bo'sh qiymat, eng kichik va eng katta son. Kabisa yil masalasida ham tartib muhim: avval eng aniq shart (400 ga bo'linish), keyin umumiyroqlari tekshiriladi.

```javascript
function toifa(yosh) {
  if (yosh < 13) return "bola";
  if (yosh < 18) return "o'smir";
  return "katta";
}

console.log(toifa(12), toifa(13), toifa(18));
```

Bu funksiyada `else` shart emas: `return` funksiyani to'xtatadi, shuning uchun keyingi qatorlarga faqat oldingi shartlar bajarilmaganda yetib boriladi. Masalalarda har safar o'zingizdan so'rang: "Eng chekka qiymatda kodim nima qiladi?"

## Ko'p uchraydigan xatolar

Birinchi xato — teng belgisini adashtirish: shartda qiymat berish belgisi emas, taqqoslash belgisi kerak. Ikkinchi xato — shartlar tartibi: agar umumiy shartni oldin yozsangiz, aniqroq shartlarga navbat yetmay qoladi. Uchinchi xato — chegarani noto'g'ri tanlash, ya'ni `>` o'rniga `>=` yozish yoki aksincha. Shartni yozgach, uni uchta qiymat bilan sinab ko'ring: chegaradan pastda, aynan chegarada va chegaradan yuqorida. Shunda ko'pchilik xatolar darhol ko'rinadi.

Mustahkamlash uchun kichik topshiriq: sonning musbat, manfiy yoki nol ekanini aytadigan funksiya yozing. Keyin uni -1, 0 va 1 qiymatlari bilan tekshiring.
