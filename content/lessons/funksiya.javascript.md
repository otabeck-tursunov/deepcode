# Funksiyalar: murakkab ishni kichik bo'laklarga bo'lish

Hozirgacha har bir masalada bitta funksiya yozdingiz. Katta masalalarda esa bitta funksiyaga hamma narsani sig'dirish noqulay: kod uzun, o'qish qiyin va xato topish mushkul. Yechim — ishni kichik yordamchi funksiyalarga bo'lish: har biri bitta aniq vazifani bajaradi, asosiy funksiya esa ularni chaqiradi. Bu qadamda yordamchi funksiyalar, standart qiymatli parametrlar va bir nechta qiymatni qaytarishni o'rganamiz.

## Yordamchi funksiya

Funksiya ichida boshqa funksiyani chaqirish mumkin. Quyidagi namunada `kvadrat` bitta ishni qiladi, `kvadratlarYigindisi` esa uni ikki marta ishlatadi. Takrorlanuvchi hisobni bir marta yozib, nom bilan chaqirish kodni qisqa va tushunarli qiladi. `function` bilan e'lon qilingan funksiyani chaqiruvdan keyin yozsangiz ham ishlaydi, chunki JavaScript uni oldindan taniydi.

```javascript
function kvadrat(n) {
  return n * n;
}

function kvadratlarYigindisi(a, b) {
  return kvadrat(a) + kvadrat(b);
}

console.log(kvadratlarYigindisi(3, 4));
```

## Standart qiymatli parametr

Parametrga standart qiymat berish mumkin: chaqirishda u berilmasa, shu qiymat ishlatiladi. Qiymat `=` bilan parametr nomidan keyin yoziladi. Bu "odatda shunday, lekin kerak bo'lsa o'zgartiring" holatlari uchun qulay.

```javascript
function salomlash(ism, belgi = "!") {
  return "Salom, " + ism + belgi;
}

console.log(salomlash("Ali"));
console.log(salomlash("Vali", "?"));
```

## Bir nechta qiymat qaytarish

JavaScript funksiyasi bitta qiymat qaytaradi, lekin u massiv bo'lishi mumkin. Natijani esa kvadrat qavs bilan bir qatorda bir nechta o'zgaruvchiga ajratib olish (destrukturizatsiya) mumkin. Bizning masalalarda natijani massiv sifatida qaytarish talab qilinadi: `[engKichik, engKatta]`.

```javascript
function minVaMax(sonlar) {
  return [Math.min(...sonlar), Math.max(...sonlar)];
}

const [engKichik, engKatta] = minVaMax([4, 9, 2, 7]);
console.log(engKichik, engKatta);
```

## Funksiya ichidagi o'zgaruvchilar

Funksiya ichida `let` yoki `const` bilan e'lon qilingan o'zgaruvchi faqat shu funksiya ichida mavjud: tashqarida uni ko'rib bo'lmaydi. Shuning uchun ikki funksiyada bir xil nomli o'zgaruvchi ishlatsangiz ham, ular bir-biriga xalaqit bermaydi. Qiymatni funksiyalar o'rtasida uzatishning to'g'ri yo'li — parametr va `return`.

## Ko'p uchraydigan xatolar

Birinchi xato — funksiyani chaqirmasdan faqat nomini yozish: `kvadrat` boshqa, `kvadrat(3)` boshqa narsa. Ikkinchi xato — yordamchi funksiyada `return` ni unutish: natijada chaqirgan joyga `undefined` keladi va hisob `NaN` bo'lib qoladi. Uchinchi xato — qiymat qaytaradigan joyda `console.log` yozib qo'yish: ekranga chiqadi, lekin funksiya hech narsa qaytarmaydi. To'rtinchi xato — yordamchi funksiya nomini asosiy funksiya nomi bilan bir xil qoldirish: keyingisi oldingisini yopib qo'yadi. Masalada funksiya nomini o'zgartirmang: tizim aynan shu nom bilan chaqiradi, yordamchi funksiyalar nomini esa o'zingiz tanlaysiz.

Amaliy maslahat: yordamchi funksiya nomi u nima qilishini aytsin (`tubMi`, `kvadrat`, `yigindiHisobla`). Funksiya bitta ishni bajarsa, uni alohida sinash va boshqa masalada qayta ishlatish oson. Qiyin masalani yechishda avval qaysi kichik vazifalar kerakligini yozib chiqing, har birini alohida funksiya qiling va oxirida ularni asosiy funksiyada birlashtiring.
