# Asoslar: o'zgaruvchi, amal va return

Dastur — kompyuterga beriladigan aniq ko'rsatmalar ketma-ketligi. Python bu ko'rsatmalarni yuqoridan pastga, qator-qator o'qiydi va bajaradi. Birinchi qadamda uchta g'oyani o'rganamiz: ma'lumotni saqlash, u bilan hisoblash va natijani qaytarish. Bular keyingi barcha mavzularning poydevori, shuning uchun shoshilmasdan, har bir namunani o'zingiz o'zgartirib ko'ring.

## O'zgaruvchi

O'zgaruvchi — qiymat yozib qo'yiladigan nomli quti. Qiymatni `=` belgisi bilan beramiz: chap tomonda nom, o'ng tomonda qiymat turadi. Nomda bo'shliq bo'lmaydi va u raqam bilan boshlanmaydi. Python'da odatda kichik harflar va pastki chiziq ishlatiladi, masalan `narx_somda`. Matn qo'shtirnoq ichida yoziladi, son esa qo'shtirnoqsiz.

```python
ism = "Dilnoza"
yosh = 17
print(ism, "yoshi", yosh)
yosh = yosh + 1
print("Keyingi yil:", yosh)
```

`print` qiymatni ekranga chiqaradi. To'rtinchi qatorda `yosh` ning eski qiymatidan yangisini hisoblab, yana o'sha qutiga yozdik. Shunday qilib, o'zgaruvchining qiymati dastur davomida o'zgarib turishi mumkin.

## Amallar

Sonlar bilan ishlash uchun amallar bor: `+` qo'shish, `-` ayirish, `*` ko'paytirish, `/` bo'lish, `//` butun bo'lish, `%` qoldiq va `**` daraja. Qoldiq amali ayniqsa foydali: masalan, son juft yoki toqligini aniqlashda undan foydalanamiz. Amallar tartibi matematikadagi kabi: avval ko'paytirish va bo'lish, keyin qo'shish va ayirish. Tartibni o'zgartirmoqchi bo'lsangiz, qavs ishlating.

```python
a = 17
b = 5
print(a + b)
print(a // b)
print(a % b)
print(2 ** 10)
```

`17 // 5` butun bo'linma 3 ni, `17 % 5` esa qoldiq 2 ni beradi. Oddiy `/` bo'lish esa har doim kasr son qaytaradi, masalan `17 / 5` natijasi 3.4 bo'ladi.

## Funksiya va return

Funksiya — nom berilgan kichik dastur. U `def` so'zi bilan boshlanadi, qavs ichida kirish qiymatlari, ya'ni parametrlar yoziladi. Funksiya ichidagi qatorlar to'rt bo'shliq bilan suriladi, bu Python uchun majburiy. Eng muhim so'z — `return`: u hisoblangan natijani funksiyadan tashqariga beradi.

```python
def yuz(eni, boyi):
    return eni * boyi

natija = yuz(4, 5)
print(natija)
```

Ko'p boshlovchilar `print` va `return` ni adashtiradi. `print` faqat ekranga yozadi, uning natijasini boshqa joyda ishlatib bo'lmaydi. `return` esa qiymatni qaytaradi, uni o'zgaruvchiga saqlash yoki boshqa funksiyaga berish mumkin. Bizning masalalarda natijani doim `return` bilan qaytarasiz: tizim funksiyangizni turli kirishlar bilan chaqirib, qaytgan qiymatni tekshiradi. Funksiya hech narsa qaytarmasa, Python `None` beradi, ya'ni "hech narsa".

Shu qadamdagi masalalarni funksiyasiz ham yechish mumkin: har bir qiymatni `int(input())` bilan o'qib, javobni `print` bilan chiqarasiz. Keyingi qadamlarda esa faqat funksiya yoziladi.

Endi masalalarga o'ting. Xato qilishdan qo'rqmang: har bir urinish o'rgatadi.

## Ko'p uchraydigan xatolar

Boshlovchilar odatda uchta joyda yiqiladi. Birinchisi — nom xatosi: o'zgaruvchini e'lon qilishdan oldin ishlatish yoki nomni boshqacha yozish (`yosh` va `Yosh` turli nomlar, katta-kichik harf farqlanadi). Ikkinchisi — turlarni aralashtirish: `"5"` matn, `5` esa son, ularni qo'shib bo'lmaydi yoki kutilmagan natija chiqadi. Uchinchisi — `return` ni unutish: funksiya hisoblaydi, lekin hech narsa qaytarmaydi va natija bo'sh chiqadi. Xato xabarini o'qishga odatlaning: unda qaysi qatorda va nima buzilgani yozilgan. Bizning tizim ham xatoni o'zbekcha izohlab beradi.

Mustahkamlash uchun kichik topshiriq: o'zingiz ikkita son oling, ularning yig'indisi, ko'paytmasi va qoldig'ini hisoblab ekranga chiqaring. So'ng shu hisobni funksiyaga o'rab, natijani `return` bilan qaytaring.
