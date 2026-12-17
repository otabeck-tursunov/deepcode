# Rekursiya: funksiya o'zini chaqiradi

Ba'zi masalalar o'zining kichikroq nusxasiga o'xshaydi. Masalan, `5!` ni hisoblash uchun `4!` ni bilish kerak, `4!` uchun `3!` ni va hokazo. Shunda funksiya masalani kichraytirib, **o'zini chaqirishi** mumkin: bu usul **rekursiya** deyiladi. Rekursiya aniq ikki qismdan iborat: to'xtash sharti (bazaviy holat) va kichraytirilgan masalaga o'tish (rekursiv holat). To'xtash sharti bo'lmasa, funksiya cheksiz o'zini chaqiradi va dastur xato bilan to'xtaydi.

## Birinchi misol: faktorial

`n!` ni shunday ta'riflash mumkin: `0! = 1`, boshqa holda `n! = n * (n - 1)!`. Birinchi qator — to'xtash sharti, ikkinchisi — kichikroq masalaga o'tish. Har chaqirishda `n` bittaga kamayadi va albatta 0 ga yetadi.

```javascript
function faktorial(n) {
  if (n === 0) return 1;
  return n * faktorial(n - 1);
}

console.log(faktorial(5));
```

## Massiv ustida rekursiya

Massivni ham rekursiv ko'rish mumkin: massiv yig'indisi = birinchi element + qolgan massiv yig'indisi. To'xtash sharti — bo'sh massiv, uning yig'indisi 0. Qolgan qismni `massiv.slice(1)` beradi. Bu usul massiv har chaqirishda qisqarishi tufayli to'xtaydi.

```javascript
function yigindi(massiv) {
  if (massiv.length === 0) return 0;
  return massiv[0] + yigindi(massiv.slice(1));
}

console.log(yigindi([1, 2, 3, 4]));
```

## Eslab qolish bilan tezlashtirish

Ba'zi rekursiyalar bir xil masalani qayta-qayta hisoblaydi: Fibonachchida `F(30)` ni oddiy rekursiya bilan hisoblash millionlab chaqiruv talab qiladi. Chiqarilgan natijalarni obyektda saqlab, qayta hisoblashning oldini olish mumkin. Bu usul **eslab qolish** (memoizatsiya) deyiladi va rekursiyani bir necha ming marta tezlashtiradi.

```javascript
const eslab = {};

function fib(n) {
  if (n < 2) return n;
  if (!(n in eslab)) {
    eslab[n] = fib(n - 1) + fib(n - 2);
  }
  return eslab[n];
}

console.log(fib(50));
```

## Ko'p uchraydigan xatolar

Birinchi xato — to'xtash shartini unutish: funksiya cheksiz chaqiriladi va `RangeError: Maximum call stack size exceeded` chiqadi. Ikkinchi xato — masala kichrayishini ta'minlamaslik: `faktorial(n)` ichida `faktorial(n)` ni chaqirish. Uchinchi xato — to'xtash sharti noto'g'ri tekshirilgani: masalan `n === 0` o'rniga `n === 1` yozib, `faktorial(0)` da cheksiz chaqirish. To'rtinchi xato — rekursiyaga haddan tashqari tayanish: chuqurligi o'n minglab bo'lsa, JavaScript to'xtatadi, bunday paytda sikl yaxshiroq. Yechishdan oldin ikki savolga javob bering: eng sodda holat nima va masalani qanday kichraytiraman?

Rekursiyani sikl bilan solishtiring: har ikkisi takrorlashdir. Sikl odatda tezroq va xotirani kam oladi, rekursiya esa masala o'zining kichik nusxasiga o'xshaganda (ichma-ich tuzilma, massivni bo'lish) kodni juda sodda qiladi. Rekursiv funksiyani sinashda avval eng kichik kirishni tekshiring, so'ng bitta kattasini: agar ikkalasi to'g'ri bo'lsa, qolganlari ham to'g'ri bo'lishi kerak.
