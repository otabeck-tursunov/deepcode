# Obyekt: kalit bo'yicha qiymat topish

Massivda elementni raqam (indeks) bilan topamiz. Lekin ko'pincha nom bilan topish qulayroq: "Dilnoza" ning bahosi, "olma" ning narxi. Buning uchun obyekt (object) bor: kalit va qiymat juftliklari to'plami, figurali qavs ichida yoziladi.

## Yaratish va o'qish

Har bir juftlik `kalit: qiymat` ko'rinishida yoziladi. Qiymatni kalit bilan olamiz, yangi juftlik qo'shish yoki eskisini o'zgartirish ham shu yo'l bilan bo'ladi. Kalitlar takrorlanmaydi. Mavjud bo'lmagan kalitni so'rasangiz, xato chiqmaydi, `undefined` qaytadi.

```javascript
const narx = { olma: 12000, anor: 18000 };
console.log(narx["olma"]);
narx["uzum"] = 25000;
narx.olma = 13000;
console.log(Object.keys(narx).length);
console.log("anor" in narx);
```

`in` operatori kalit borligini tekshiradi. Kalit nuqta bilan (`narx.olma`) yoki kvadrat qavs bilan (`narx["olma"]`) olinadi. Kalit o'zgaruvchida saqlansa, faqat kvadrat qavs ishlaydi.

## Sanash namunasi

Obyektning eng mashhur ishlatilishi — sanash. Masalan, matndagi har bir belgi necha marta uchrashini bilmoqchimiz. Har bir belgi uchun kalit sifatida o'zini olamiz, qiymat sifatida sonini saqlaymiz. Belgi birinchi marta kelsa, 1 deb yozamiz, aks holda sonni oshiramiz. `||` yordamida buni bir qatorda yozish mumkin.

```javascript
const matn = "salomat";
const soni = {};
for (const belgi of matn) {
  soni[belgi] = (soni[belgi] || 0) + 1;
}
console.log(JSON.stringify(soni));
```

Natijada `{"s":1,"a":2,"l":1,"o":1,"m":1,"t":1}` ko'rinishidagi obyekt hosil bo'ladi. Shu usul bilan eng ko'p uchragan so'zni topish ham mumkin: avval hamma so'zni sanaymiz, keyin eng katta songa ega kalitni qidiramiz.

## Obyekt ustida sikl

`for...in` sikli obyektda kalitlarni beradi. Kalit va qiymatni birga olish uchun `Object.entries()` ishlatiladi. Kalitlar qo'shilgan tartibda saqlanadi, lekin tenglikni solishtirishda tartib e'tiborga olinmaydi.

```javascript
const ball = { Ali: 7, Vali: 9, Sami: 9 };
let eng = 0;
let nomi = "";
for (const [ism, b] of Object.entries(ball)) {
  if (b > eng) {
    eng = b;
    nomi = ism;
  }
}
console.log(nomi, eng);
```

Bu yerda teng ballda birinchi uchragan o'yinchi qoldi, chunki faqat qat'iy katta bo'lsagina almashtirdik. Qiyin masalalarda shunday tenglik holatlarini aniq shartga yozing.

## Ko'p uchraydigan xatolar

Birinchi xato — mavjud bo'lmagan kalitni so'rash: sanashdan oldin kalit bormi, tekshirish yoki boshlang'ich qiymatni berish kerak. Ikkinchi xato — kalit turini adashtirish: `1` soni va `"1"` matni turli kalitlar. Uchinchi xato — tenglikda tartibga tayanish: kalitlar tartibini hisoblashda ishlatmang, tartibni bilmoqchi bo'lsangiz, aniq o'tish tartibini o'zingiz belgilang. To'rtinchi xato — teng natija holatini e'tiborsiz qoldirish: eng ko'p uchragan so'zdan bir nechtasi bo'lsa, qaysi birini qaytarish kerak, masala shartida yozilgan bo'ladi.

Mustahkamlash uchun kichik topshiriq: so'zlar ro'yxatida har bir so'z necha marta uchrashini sanang. Natijada eng ko'p takrorlanganini toping.
