# Rekursiya: funksiya o'zini chaqiradi

Ba'zi masalalar o'zining kichikroq nusxasiga o'xshaydi. Masalan, `5!` ni hisoblash uchun `4!` ni bilish kerak, `4!` uchun `3!` ni va hokazo. Shunda funksiya masalani kichraytirib, **o'zini chaqirishi** mumkin: bu usul **rekursiya** deyiladi. Rekursiya aniq ikki qismdan iborat: to'xtash sharti (bazaviy holat) va kichraytirilgan masalaga o'tish (rekursiv holat). To'xtash sharti bo'lmasa, funksiya cheksiz o'zini chaqiradi va dastur xato bilan to'xtaydi.

## Birinchi misol: faktorial

`n!` ni shunday ta'riflash mumkin: `0! = 1`, boshqa holda `n! = n * (n - 1)!`. Birinchi qator — to'xtash sharti, ikkinchisi — kichikroq masalaga o'tish. Har chaqirishda `n` bittaga kamayadi va albatta 0 ga yetadi.

```python
def faktorial(n):
    if n == 0:
        return 1
    return n * faktorial(n - 1)

print(faktorial(5))
```

## Ro'yxat ustida rekursiya

Ro'yxatni ham rekursiv ko'rish mumkin: ro'yxat yig'indisi = birinchi element + qolgan ro'yxat yig'indisi. To'xtash sharti — bo'sh ro'yxat, uning yig'indisi 0. Qolgan qismni `royxat[1:]` kesimi beradi. Bu usul ro'yxat har chaqirishda qisqarishi tufayli to'xtaydi.

```python
def yigindi(royxat):
    if len(royxat) == 0:
        return 0
    return royxat[0] + yigindi(royxat[1:])

print(yigindi([1, 2, 3, 4]))
```

## Eslab qolish bilan tezlashtirish

Ba'zi rekursiyalar bir xil masalani qayta-qayta hisoblaydi: Fibonachchida `F(30)` ni oddiy rekursiya bilan hisoblash millionlab chaqiruv talab qiladi. Chiqarilgan natijalarni lug'atda saqlab, qayta hisoblashning oldini olish mumkin. Bu usul **eslab qolish** (memoizatsiya) deyiladi va rekursiyani bir necha ming marta tezlashtiradi.

```python
eslab = {}

def fib(n):
    if n < 2:
        return n
    if n not in eslab:
        eslab[n] = fib(n - 1) + fib(n - 2)
    return eslab[n]

print(fib(50))
```

## Ko'p uchraydigan xatolar

Birinchi xato — to'xtash shartini unutish: funksiya cheksiz chaqiriladi va `RecursionError` chiqadi. Ikkinchi xato — masala kichrayishini ta'minlamaslik: `faktorial(n)` ichida `faktorial(n)` ni chaqirish. Uchinchi xato — to'xtash sharti noto'g'ri tekshirilgani: masalan `n == 0` o'rniga `n == 1` yozib, `faktorial(0)` da cheksiz chaqirish. To'rtinchi xato — rekursiyaga haddan tashqari tayanish: chuqurligi minglab bo'lsa, Python to'xtatadi, bunday paytda sikl yaxshiroq. Yechishdan oldin ikki savolga javob bering: eng sodda holat nima va masalani qanday kichraytiraman?

Rekursiyani sikl bilan solishtiring: har ikkisi takrorlashdir. Sikl odatda tezroq va xotirani kam oladi, rekursiya esa masala o'zining kichik nusxasiga o'xshaganda (ichma-ich tuzilma, ro'yxatni bo'lish) kodni juda sodda qiladi. Rekursiv funksiyani sinashda avval eng kichik kirishni tekshiring, so'ng bitta kattasini: agar ikkalasi to'g'ri bo'lsa, qolganlari ham to'g'ri bo'lishi kerak.
