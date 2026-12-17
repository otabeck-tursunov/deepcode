# Massiv: ko'p qiymatni bir joyda saqlash

Ko'pincha bitta qiymat emas, ko'plab qiymatlar bilan ishlaymiz: sinfdagi baholar, do'kondagi narxlar, so'zlar. Ularni har biriga alohida o'zgaruvchi ochib saqlab bo'lmaydi. Buning uchun massiv (array) bor: tartiblangan qiymatlar to'plami, kvadrat qavs ichida vergul bilan yoziladi.

## Yaratish va indeks

Massiv elementlari matndagi kabi noldan boshlab raqamlanadi. `massiv.length` elementlar sonini beradi. Elementni indeks bilan olamiz va xuddi shu yo'l bilan o'zgartirishimiz ham mumkin. `const` bilan e'lon qilingan massivning ichidagi elementlarni o'zgartirish mumkin, faqat o'zgaruvchining o'zini boshqa qiymatga almashtirib bo'lmaydi.

```javascript
const baholar = [4, 5, 3, 5];
console.log(baholar.length);
console.log(baholar[0], baholar[baholar.length - 1]);
baholar[2] = 4;
console.log(baholar.join(","));
```

Yangi element qo'shish uchun `push` usuli ishlatiladi, u elementni oxiriga qo'shadi. Massiv ichida istalgan tur bo'lishi mumkin: sonlar, matnlar, hatto boshqa massivlar ham.

## Sikl va yig'ish

Massivning hamma elementini ko'rish uchun `for...of` ishlatamiz. Bu yerda ham to'plovchi usuli ishlaydi: yig'indi, eng katta qiymat yoki sanoq hisoblash mumkin. Eng katta qiymatni topishda to'plovchi sifatida eng katta deb qabul qilingan elementni saqlaymiz va har yangi elementni u bilan solishtiramiz.

```javascript
const sonlar = [3, 9, 4, 7];
let engKatta = sonlar[0];
let yigindi = 0;
for (const son of sonlar) {
  yigindi += son;
  if (son > engKatta) engKatta = son;
}
console.log(yigindi, engKatta);
```

Bo'sh massiv bilan ehtiyot bo'ling: `sonlar[0]` bo'sh massivda `undefined` beradi va keyingi hisob xato natija chiqaradi. Bunday chegara holatini oldindan tekshiring.

## Yangi massiv yasash

Juda keng tarqalgan usul: eski massivdan shartga mos elementlarni yangi massivga yig'ish. Bu filtrlash deyiladi. Asl massiv o'zgarmaydi. Shu usul bilan juft sonlarni ajratish, uzun so'zlarni tanlash kabi masalalar yechiladi.

```javascript
const sonlar = [1, 2, 3, 4, 5, 6];
const juftlar = [];
for (const son of sonlar) {
  if (son % 2 === 0) juftlar.push(son);
}
console.log(juftlar.join(","));
console.log([5, 2, 8, 1].sort((a, b) => a - b).join(","));
```

`sort` massivning o'zini tartiblaydi va faqat tartib funksiyasi berilsa sonlarni to'g'ri saralaydi. Ikkinchi eng katta son kabi qiyinroq masalalarda massivni tartiblash o'rniga bitta o'tishda ikkita o'zgaruvchi saqlash samaraliroq ekanini Hard masalada ko'rasiz.

## Ko'p uchraydigan xatolar

Birinchi xato — indeks chegarasidan chiqish: elementlar soni 4 bo'lsa, oxirgi indeks 3. Ikkinchi xato — bo'sh to'plam: bo'sh ro'yxatning birinchi elementi yo'q, eng katta qiymati ham yo'q, shuning uchun bunday holatni alohida ko'rib chiqing. Uchinchi xato — ro'yxatni sikl davomida o'zgartirish: o'tib ketayotgan ro'yxatdan element qo'shish yoki o'chirish kutilmagan natija beradi, afzali yangi ro'yxat yasash. To'rtinchi xato — nusxa olish o'rniga bir xil ro'yxatga ikkinchi nom berish: ikkala nom ham bitta ro'yxatni o'zgartiradi. Kartochkalarda shu holat tez-tez so'raladi.

Mustahkamlash uchun kichik topshiriq: sonlar ro'yxatidan faqat 10 dan kattalarini yangi ro'yxatga ajrating va bo'sh ro'yxat bilan sinab ko'ring.
