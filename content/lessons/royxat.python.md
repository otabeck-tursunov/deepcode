# Ro'yxat: ko'p qiymatni bir joyda saqlash

Ko'pincha bitta qiymat emas, ko'plab qiymatlar bilan ishlaymiz: sinfdagi baholar, do'kondagi narxlar, so'zlar. Ularni har biriga alohida o'zgaruvchi ochib saqlab bo'lmaydi. Buning uchun ro'yxat (list) bor: tartiblangan qiymatlar to'plami, kvadrat qavs ichida vergul bilan yoziladi.

## Yaratish va indeks

Ro'yxat elementlari matndagi kabi noldan boshlab raqamlanadi. `len(royxat)` elementlar sonini beradi. Elementni indeks bilan olamiz va xuddi shu yo'l bilan o'zgartirishimiz ham mumkin, chunki matndan farqli o'laroq ro'yxat o'zgaruvchan.

```python
baholar = [4, 5, 3, 5]
print(len(baholar))
print(baholar[0], baholar[-1])
baholar[2] = 4
print(baholar)
```

Yangi element qo'shish uchun `append` usuli ishlatiladi, u elementni oxiriga qo'shadi. Ro'yxat ichida istalgan tur bo'lishi mumkin: sonlar, matnlar, hatto boshqa ro'yxatlar ham.

## Sikl va yig'ish

Ro'yxatning hamma elementini ko'rish uchun `for` ishlatamiz. Bu yerda ham to'plovchi usuli ishlaydi: yig'indi, eng katta qiymat yoki sanoq hisoblash mumkin. Eng katta qiymatni topishda to'plovchi sifatida eng katta deb qabul qilingan elementni saqlaymiz va har yangi elementni u bilan solishtiramiz.

```python
sonlar = [3, 9, 4, 7]
eng_katta = sonlar[0]
yigindi = 0
for son in sonlar:
    yigindi += son
    if son > eng_katta:
        eng_katta = son
print(yigindi, eng_katta)
```

Bo'sh ro'yxat bilan ehtiyot bo'ling: `sonlar[0]` bo'sh ro'yxatda `IndexError` beradi. Bunday chegara holatini oldindan tekshiring.

## Yangi ro'yxat yasash

Juda keng tarqalgan usul: eski ro'yxatdan shartga mos elementlarni yangi ro'yxatga yig'ish. Bu filtrlash deyiladi. Asl ro'yxat o'zgarmaydi. Shu usul bilan juft sonlarni ajratish, uzun so'zlarni tanlash kabi masalalar yechiladi.

```python
sonlar = [1, 2, 3, 4, 5, 6]
juftlar = []
for son in sonlar:
    if son % 2 == 0:
        juftlar.append(son)
print(juftlar)
print(sorted([5, 2, 8, 1]))
```

`sorted` tartiblangan yangi ro'yxat qaytaradi. Ikkinchi eng katta son kabi qiyinroq masalalarda ro'yxatni tartiblash o'rniga bitta o'tishda ikkita o'zgaruvchi saqlash samaraliroq ekanini Hard masalada ko'rasiz.

## Ko'p uchraydigan xatolar

Birinchi xato — indeks chegarasidan chiqish: elementlar soni 4 bo'lsa, oxirgi indeks 3. Ikkinchi xato — bo'sh to'plam: bo'sh ro'yxatning birinchi elementi yo'q, eng katta qiymati ham yo'q, shuning uchun bunday holatni alohida ko'rib chiqing. Uchinchi xato — ro'yxatni sikl davomida o'zgartirish: o'tib ketayotgan ro'yxatdan element qo'shish yoki o'chirish kutilmagan natija beradi, afzali yangi ro'yxat yasash. To'rtinchi xato — nusxa olish o'rniga bir xil ro'yxatga ikkinchi nom berish: ikkala nom ham bitta ro'yxatni o'zgartiradi. Kartochkalarda shu holat tez-tez so'raladi.

Mustahkamlash uchun kichik topshiriq: sonlar ro'yxatidan faqat 10 dan kattalarini yangi ro'yxatga ajrating va bo'sh ro'yxat bilan sinab ko'ring.
