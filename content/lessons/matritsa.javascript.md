# Ichma-ich massivlar: jadval va matritsa

Massiv elementi sifatida boshqa massiv ham bo'lishi mumkin. Shunday tuzilma jadvalni ifodalaydi: tashqi massiv qatorlardan, har bir ichki massiv esa shu qatordagi sonlardan iborat. Maktab jadvali, o'yin maydoni, rasmning piksellari, sinf baholari — hammasi shunday saqlanadi. Bunday jadval **matritsa** deyiladi. Bu qadamda matritsa elementiga murojaat qilish, uni sikl bilan aylanish va yangisini yasashni o'rganamiz.

## Element va o'lcham

Matritsadagi elementni ikki indeks bilan olamiz: avval qator, keyin ustun: `m[qator][ustun]`. Qatorlar soni `m.length`, ustunlar soni esa birinchi qatorning uzunligi: `m[0].length`. Indekslar, odatdagidek, noldan boshlanadi.

```javascript
const m = [[1, 2, 3],
           [4, 5, 6]];
console.log(m[1][2]);
console.log(m.length, m[0].length);
```

## Ikki sikl bilan aylanish

Hamma elementni ko'rish uchun ichma-ich ikkita sikl yoziladi: tashqisi qatorlarni, ichkisi shu qatorning ustunlarini aylanadi. Shu usul bilan yig'indi, eng katta qiymat yoki sanoq hisoblash mumkin. Ustun bo'yicha ishlash uchun esa tashqi siklni ustunlar bo'yicha yuritamiz va har safar barcha qatorlarning shu ustunidagi elementini olamiz.

```javascript
const m = [[1, 2, 3],
           [4, 5, 6]];
let yigindi = 0;
for (const qator of m) {
  for (const son of qator) {
    yigindi += son;
  }
}
console.log(yigindi);

const ustunYigindilari = [];
for (let j = 0; j < m[0].length; j++) {
  let s = 0;
  for (let i = 0; i < m.length; i++) {
    s += m[i][j];
  }
  ustunYigindilari.push(s);
}
console.log(ustunYigindilari.join(","));
```

## Yangi matritsa yasash

Yangi matritsani qator-qator yig'ib yasaymiz: har qator uchun bo'sh massiv ochib, unga elementlarni qo'shamiz, so'ng uni natijaga joylaymiz. Masalan, transponirlashda (qator va ustunlarni almashtirishda) yangi matritsaning `j`-qatori eskisining `j`-ustuniga teng bo'ladi.

```javascript
const m = [[1, 2, 3],
           [4, 5, 6]];
const t = [];
for (let j = 0; j < m[0].length; j++) {
  const qator = [];
  for (let i = 0; i < m.length; i++) {
    qator.push(m[i][j]);
  }
  t.push(qator);
}
console.log(JSON.stringify(t));
```

## Ko'p uchraydigan xatolar

Birinchi xato — indekslarni almashtirish: `m[ustun][qator]` yozib, chegaradan chiqib ketish: natija xato bermasdan `undefined` bo'ladi va hisob buziladi. Ikkinchi xato — bo'sh matritsani hisobga olmaslik: `m[0].length` bo'sh massivda xato beradi. Uchinchi xato — `new Array(3).fill([])` yozib, bir xil qatorni hamma joyga nusxalash: barcha qator bitta massivga ishora qiladi. Yangi qatorlarni siklda alohida yasang. To'rtinchi xato — qator va ustun sonlarini adashtirish: kvadrat bo'lmagan matritsada ular teng emas.

Matritsa masalalarida avval kichik misolni qog'ozga chizing: 2 qator va 3 ustunli jadval. Qaysi element qaysi indeksda turishini yozib chiqsangiz, ichki va tashqi sikl chegaralarini adashtirmaysiz. Kvadrat matritsada qator va ustunlar soni teng, diagonal elementlarning ikkala indeksi ham bir xil bo'ladi. Natija ham matritsa bo'lsa, yangi massivni siklda yig'ing va asl matritsani o'zgartirmang.

Matritsa ustida ishlaganda har doim chegara holatlarini o'ylang: bitta qatorli, bitta ustunli yoki bitta elementli matritsa. Ularda ham kodingiz to'g'ri ishlashi kerak. Natijani to'plovchida yig'ib, siklni bir marta yozing: ortiqcha takrorlash xatoga olib keladi.
