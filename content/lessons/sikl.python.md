# Sikl: takrorlashni kompyuterga topshiring

Bir ishni yuz marta bajarish kerak bo'lsa, yuz qator yozmaymiz. Buning uchun sikl bor: kompyuter bir xil ko'rsatmani kerakli marta takrorlaydi. Python'da ikki turi bor: `for` — nechta marta takrorlash oldindan ma'lum bo'lganda, `while` — shart to'g'ri bo'lib turguncha takrorlash.

## for va range

`range(n)` sonlarni 0 dan n gacha (n kirmaydi) hosil qiladi. `range(1, 6)` esa 1 dan 5 gacha beradi. Sikl o'zgaruvchisi har aylanishda keyingi qiymatni oladi. Takrorlanadigan qatorlar to'rt bo'shliq bilan suriladi.

Sikl yordamida yig'indi hisoblash eng ko'p uchraydigan usul. Avval yig'indi uchun nol qiymatli o'zgaruvchi ochamiz, so'ng har aylanishda unga yangi sonni qo'shamiz. Bunday o'zgaruvchi to'plovchi (akkumulyator) deyiladi.

```python
yigindi = 0
for son in range(1, 11):
    yigindi += son
print(yigindi)
```

`yigindi += son` yozuvi `yigindi = yigindi + son` bilan bir xil. Ko'paytma hisoblasangiz, to'plovchini 0 dan emas, 1 dan boshlang: aks holda hamma narsa nolga ko'payadi.

## while va to'xtatish

`while` shart to'g'ri bo'lguncha takrorlaydi. Unda sikl o'zgaruvchisini o'zingiz o'zgartirishingiz kerak, aks holda sikl hech qachon tugamaydi. Bu eng ko'p uchraydigan xato: cheksiz sikl. Bizning tizim bunday kodni vaqt tugagach to'xtatadi va sahifa qotib qolmaydi.

```python
n = 27
qadam = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    qadam += 1
print(qadam)
```

Siklni erta to'xtatish uchun `break` ishlatiladi. Qidirish masalalarida bu qulay: kerakli narsa topilgach, davom etishning hojati yo'q. Masalan, sonning bo'luvchisini qidirganda birinchisi topilishi bilan javob tayyor.

```python
n = 91
topildi = False
for i in range(2, n):
    if n % i == 0:
        topildi = True
        break
print(topildi)
```

Sikl yozishdan oldin uch savolga javob bering: nimani takrorlayman, qaysi qiymatdan boshlayman va qachon to'xtayman?

## Ko'p uchraydigan xatolar

Siklda eng ko'p uchraydigan xato — bittaga adashish: bir marta ortiq yoki bir marta kam takrorlash. U odatda chegaraning kirish-kirmasligidan chiqadi: oraliqning oxirgi soni hisobga kiradimi? Ikkinchi xato — to'plovchining boshlang'ich qiymati: yig'indi uchun 0, ko'paytma uchun 1 olinadi. Uchinchi xato — to'plovchini sikl ichida qayta nolga tushirib yuborish: natija har aylanishda yo'qoladi. To'rtinchisi — cheksiz sikl, ya'ni shart hech qachon yolg'on bo'lmaydi. Shubha tug'ilsa, kichik qiymat bilan qog'ozda bir necha aylanishni qo'lda bajarib ko'ring.

Mustahkamlash uchun kichik topshiriq: 1 dan n gacha bo'lgan juft sonlar yig'indisini hisoblang. So'ng n = 0 bo'lgan holatda nima chiqishini tekshiring.
