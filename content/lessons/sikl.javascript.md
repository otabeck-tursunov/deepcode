# Sikl: takrorlashni kompyuterga topshiring

Bir ishni yuz marta bajarish kerak bo'lsa, yuz qator yozmaymiz. Buning uchun sikl bor: kompyuter bir xil ko'rsatmani kerakli marta takrorlaydi. JavaScript'da asosiy turlari: `for` — nechta marta takrorlash oldindan ma'lum bo'lganda, `while` — shart to'g'ri bo'lib turguncha takrorlash.

## for sikli

`for` qavsi ichida uch qism bo'ladi: boshlang'ich qiymat, davom etish sharti va har aylanishdan keyingi o'zgarish. `for (let i = 1; i <= 5; i++)` yozuvi 1 dan 5 gacha (5 ham kiradi) takrorlaydi. Bu yerda `i++` degani `i` ni bittaga oshirish.

Sikl yordamida yig'indi hisoblash eng ko'p uchraydigan usul. Avval yig'indi uchun nol qiymatli o'zgaruvchi ochamiz, so'ng har aylanishda unga yangi sonni qo'shamiz. Bunday o'zgaruvchi to'plovchi (akkumulyator) deyiladi.

```javascript
let yigindi = 0;
for (let son = 1; son <= 10; son++) {
  yigindi += son;
}
console.log(yigindi);
```

`yigindi += son` yozuvi `yigindi = yigindi + son` bilan bir xil. Ko'paytma hisoblasangiz, to'plovchini 0 dan emas, 1 dan boshlang: aks holda hamma narsa nolga ko'payadi.

## while va to'xtatish

`while` shart to'g'ri bo'lguncha takrorlaydi. Unda sikl o'zgaruvchisini o'zingiz o'zgartirishingiz kerak, aks holda sikl hech qachon tugamaydi. Bu eng ko'p uchraydigan xato: cheksiz sikl. Bizning tizim bunday kodni vaqt tugagach to'xtatadi va sahifa qotib qolmaydi.

```javascript
let n = 27;
let qadam = 0;
while (n !== 1) {
  if (n % 2 === 0) {
    n = n / 2;
  } else {
    n = 3 * n + 1;
  }
  qadam++;
}
console.log(qadam);
```

Siklni erta to'xtatish uchun `break` ishlatiladi. Qidirish masalalarida bu qulay: kerakli narsa topilgach, davom etishning hojati yo'q. Masalan, sonning bo'luvchisini qidirganda birinchisi topilishi bilan javob tayyor.

```javascript
const n = 91;
let topildi = false;
for (let i = 2; i < n; i++) {
  if (n % i === 0) {
    topildi = true;
    break;
  }
}
console.log(topildi);
```

Sikl yozishdan oldin uch savolga javob bering: nimani takrorlayman, qaysi qiymatdan boshlayman va qachon to'xtayman?

## Ko'p uchraydigan xatolar

Siklda eng ko'p uchraydigan xato — bittaga adashish: bir marta ortiq yoki bir marta kam takrorlash. U odatda chegaraning kirish-kirmasligidan chiqadi: oraliqning oxirgi soni hisobga kiradimi? Ikkinchi xato — to'plovchining boshlang'ich qiymati: yig'indi uchun 0, ko'paytma uchun 1 olinadi. Uchinchi xato — to'plovchini sikl ichida qayta nolga tushirib yuborish: natija har aylanishda yo'qoladi. To'rtinchisi — cheksiz sikl, ya'ni shart hech qachon yolg'on bo'lmaydi. Shubha tug'ilsa, kichik qiymat bilan qog'ozda bir necha aylanishni qo'lda bajarib ko'ring.

Mustahkamlash uchun kichik topshiriq: 1 dan n gacha bo'lgan juft sonlar yig'indisini hisoblang. So'ng n = 0 bo'lgan holatda nima chiqishini tekshiring.
