# To'plam va juftliklar: noyob elementlar bilan ishlash

Massivda bir xil element necha marta bo'lsa, shuncha marta turadi va tartibi muhim. Ba'zan esa faqat savol muhim: "bu element bormi?", "nechta turli son bor?". Bunday vazifalar uchun **to'plam** (`Set`) bor: u takrorlanmaydigan elementlarni saqlaydi va elementni qidirishni juda tez bajaradi. Element qo'shilish tartibida saqlanadi, lekin masalalarda natijani odatda tartiblab (`sort`) qaytaramiz, shunda javob bir xil bo'ladi.

## To'plam yaratish va tekshirish

`new Set(massiv)` massivdan to'plam yasaydi va takrorlarni olib tashlaydi. Elementlar soni `size` xususiyatida turadi (`length` emas), `has` esa elementni tekshiradi. Element qo'shish uchun `add` ishlatiladi. To'plamni massivga aylantirish uchun `[...to'plam]` yoki `Array.from` yoziladi.

```javascript
const sonlar = [3, 1, 3, 2, 1];
const noyob = new Set(sonlar);
console.log(noyob.size);
console.log(noyob.has(2));
noyob.add(10);
console.log([...noyob].sort((a, b) => a - b).join(","));
```

## To'plamlar ustida amallar

Birlashma, kesishma va ayirmani massiv usullari bilan yozamiz. Birlashma — ikkala to'plam elementlarini bitta `Set` ga solish. Kesishma — birinchi to'plam elementlaridan ikkinchisida borlarini tanlash (`filter` va `has`). Ayirma — ikkinchisida yo'qlarini tanlash.

```javascript
const a = new Set([1, 2, 3, 4]);
const b = new Set([3, 4, 5]);
const birlashma = new Set([...a, ...b]);
const kesishma = [...a].filter((x) => b.has(x));
const ayirma = [...a].filter((x) => !b.has(x));
console.log([...birlashma].join(","));
console.log(kesishma.join(","));
console.log(ayirma.join(","));
```

## Juftlik

JavaScript'da alohida kortej turi yo'q: juftlik uchun ikki elementli massiv ishlatiladi, uni destrukturizatsiya bilan ajratib olamiz. Muhim farq: massivlar `Set` da qiymat bo'yicha emas, ishora bo'yicha solishtiriladi, shuning uchun `[1, 2]` ni `Set` da qidirib bo'lmaydi. Juftlikni qidirish kerak bo'lsa, uni matnga aylantirib saqlaymiz, masalan `"1,2"`.

```javascript
const nuqta = [3, 4];
const [x, y] = nuqta;
console.log(x + y);
const korilgan = new Set();
korilgan.add("1,2");
console.log(korilgan.has("1,2"));
```

## Ko'p uchraydigan xatolar

Birinchi xato — `size` o'rniga `length` yozish: to'plamda `length` yo'q va natija `undefined` bo'ladi. Ikkinchi xato — `.sort()` ni tartib funksiyasisiz ishlatish: sonlar matn kabi saralanadi (`10` dan keyin `9`). Uchinchi xato — `Set` da massivni qidirish: `has([1, 2])` doim `false` beradi. To'rtinchi xato — to'plamdan indeks bilan element olishga urinish: `noyob[0]` `undefined` qaytaradi. Qidirish tezligi muhim bo'lganda `has` ni `includes` o'rniga ishlatish dasturni sezilarli tezlashtiradi.

To'plam qachon kerak? Birinchidan, takrorlarni olib tashlashda. Ikkinchidan, "bu element avval uchraganmi?" savoliga tez javob berishda: to'plamda `has` amali massivdagi `includes` ga qaraganda ancha tez ishlaydi. Uchinchidan, ikki guruhning umumiy yoki farqli elementlarini topishda. Masalada tartib talab qilinsa, oxirida tartiblab qaytaring.

Shuni eslab qoling: to'plam massivni almashtirmaydi, faqat boshqa vazifaga xizmat qiladi.
