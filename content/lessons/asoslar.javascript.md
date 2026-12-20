# Asoslar: o'zgaruvchi, amal va return

Dastur — kompyuterga beriladigan aniq ko'rsatmalar ketma-ketligi. JavaScript bu ko'rsatmalarni yuqoridan pastga, qator-qator o'qiydi va bajaradi. Birinchi qadamda uchta g'oyani o'rganamiz: ma'lumotni saqlash, u bilan hisoblash va natijani qaytarish. Bular keyingi barcha mavzularning poydevori, shuning uchun shoshilmasdan, har bir namunani o'zingiz o'zgartirib ko'ring.

## O'zgaruvchi

O'zgaruvchi — qiymat yozib qo'yiladigan nomli quti. Uni `let` yoki `const` so'zi bilan e'lon qilamiz. O'zgarishi kerak bo'lgan qiymat uchun `let`, o'zgarmaydigani uchun `const` ishlatiladi. Nomda bo'shliq bo'lmaydi, u raqam bilan boshlanmaydi. JavaScript'da odatda `narxSomda` kabi, ya'ni so'zlarni bosh harf bilan ulab yoziladi. Har bir qator oxirida nuqtali vergul qo'yiladi.

```javascript
const ism = "Dilnoza";
let yosh = 17;
console.log(ism, "yoshi", yosh);
yosh = yosh + 1;
console.log("Keyingi yil:", yosh);
```

`console.log` qiymatni ekranga chiqaradi. To'rtinchi qatorda `yosh` ning eski qiymatidan yangisini hisoblab, yana o'sha qutiga yozdik. `const` bilan e'lon qilingan `ism` ni esa keyin o'zgartirib bo'lmaydi.

## Amallar

Sonlar bilan ishlash uchun amallar bor: `+` qo'shish, `-` ayirish, `*` ko'paytirish, `/` bo'lish, `%` qoldiq va `**` daraja. Qoldiq amali ayniqsa foydali: masalan, son juft yoki toqligini aniqlashda undan foydalanamiz. Amallar tartibi matematikadagi kabi: avval ko'paytirish va bo'lish, keyin qo'shish va ayirish. Tartibni o'zgartirmoqchi bo'lsangiz, qavs ishlating.

```javascript
const a = 17;
const b = 5;
console.log(a + b);
console.log(Math.floor(a / b));
console.log(a % b);
console.log(2 ** 10);
```

JavaScript'da `/` har doim oddiy bo'linma beradi, masalan `17 / 5` natijasi 3.4. Butun bo'linma kerak bo'lsa, natijani `Math.floor` bilan pastga yaxlitlaymiz. `17 % 5` esa qoldiq 2 ni beradi.

## Funksiya va return

Funksiya — nom berilgan kichik dastur. U `function` so'zi bilan boshlanadi, qavs ichida kirish qiymatlari, ya'ni parametrlar yoziladi, tanasi esa figurali qavs `{ }` ichida turadi. Eng muhim so'z — `return`: u hisoblangan natijani funksiyadan tashqariga beradi.

```javascript
function yuz(eni, boyi) {
  return eni * boyi;
}

const natija = yuz(4, 5);
console.log(natija);
```

Ko'p boshlovchilar `console.log` va `return` ni adashtiradi. `console.log` faqat ekranga yozadi, uning natijasini boshqa joyda ishlatib bo'lmaydi. `return` esa qiymatni qaytaradi, uni o'zgaruvchiga saqlash yoki boshqa funksiyaga berish mumkin. Bizning masalalarda natijani doim `return` bilan qaytarasiz: tizim funksiyangizni turli kirishlar bilan chaqirib, qaytgan qiymatni tekshiradi. Funksiya hech narsa qaytarmasa, natija `undefined` bo'ladi, ya'ni "aniqlanmagan".

Shu qadamdagi masalalarni funksiyasiz ham yechish mumkin: har bir qiymatni `Number(input())` bilan o'qib, javobni `console.log` bilan chiqarasiz. `input()` JavaScript'ning o'zida yo'q, uni shu sayt beradi. Keyingi qadamlarda esa faqat funksiya yoziladi.

Endi masalalarga o'ting. Xato qilishdan qo'rqmang: har bir urinish o'rgatadi.

## Ko'p uchraydigan xatolar

Boshlovchilar odatda uchta joyda yiqiladi. Birinchisi — nom xatosi: o'zgaruvchini e'lon qilishdan oldin ishlatish yoki nomni boshqacha yozish (`yosh` va `Yosh` turli nomlar, katta-kichik harf farqlanadi). Ikkinchisi — turlarni aralashtirish: `"5"` matn, `5` esa son, ularni qo'shib bo'lmaydi yoki kutilmagan natija chiqadi. Uchinchisi — `return` ni unutish: funksiya hisoblaydi, lekin hech narsa qaytarmaydi va natija bo'sh chiqadi. Xato xabarini o'qishga odatlaning: unda qaysi qatorda va nima buzilgani yozilgan. Bizning tizim ham xatoni o'zbekcha izohlab beradi.

Mustahkamlash uchun kichik topshiriq: o'zingiz ikkita son oling, ularning yig'indisi, ko'paytmasi va qoldig'ini hisoblab ekranga chiqaring. So'ng shu hisobni funksiyaga o'rab, natijani `return` bilan qaytaring.
