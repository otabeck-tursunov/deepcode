# Funksiyalar: murakkab ishni kichik bo'laklarga bo'lish

Hozirgacha har bir masalada bitta funksiya yozdingiz. Katta masalalarda esa bitta funksiyaga hamma narsani sig'dirish noqulay: kod uzun, o'qish qiyin va xato topish mushkul. Yechim — ishni kichik yordamchi funksiyalarga bo'lish: har biri bitta aniq vazifani bajaradi, asosiy funksiya esa ularni chaqiradi. Bu qadamda yordamchi funksiyalar, standart qiymatli parametrlar va bir nechta qiymatni qaytarishni o'rganamiz.

## Yordamchi funksiya

Funksiya ichida boshqa funksiyani chaqirish mumkin. Quyidagi namunada `kvadrat` bitta ishni qiladi, `kvadratlar_yigindisi` esa uni ikki marta ishlatadi. Takrorlanuvchi hisobni bir marta yozib, nom bilan chaqirish kodni qisqa va tushunarli qiladi. Yordamchi funksiya asosiy funksiyadan oldin yoki keyin yozilishi mumkin, muhimi — uni chaqirishdan oldin dastur uni bilsin.

```python
def kvadrat(n):
    return n * n

def kvadratlar_yigindisi(a, b):
    return kvadrat(a) + kvadrat(b)

print(kvadratlar_yigindisi(3, 4))
```

## Standart qiymatli parametr

Parametrga standart qiymat berish mumkin: chaqirishda u berilmasa, shu qiymat ishlatiladi. Standart qiymatli parametrlar har doim oxirda turadi. Bu "odatda shunday, lekin kerak bo'lsa o'zgartiring" holatlari uchun qulay.

```python
def salomlash(ism, belgi="!"):
    return "Salom, " + ism + belgi

print(salomlash("Ali"))
print(salomlash("Vali", "?"))
```

## Bir nechta qiymat qaytarish

Python'da `return` dan keyin vergul bilan bir nechta qiymat yozish mumkin: ular birga (kortej shaklida) qaytadi. Natijani esa bir qatorda ikkita o'zgaruvchiga ajratib olamiz. Bizning masalalarda natijani ro'yxat sifatida qaytarish talab qilinadi: `[eng_kichik, eng_katta]`.

```python
def min_va_max(sonlar):
    return min(sonlar), max(sonlar)

eng_kichik, eng_katta = min_va_max([4, 9, 2, 7])
print(eng_kichik, eng_katta)
```

## Funksiya ichidagi o'zgaruvchilar

Funksiya ichida e'lon qilingan o'zgaruvchi faqat shu funksiya ichida mavjud: tashqarida uni ko'rib bo'lmaydi. Shuning uchun ikki funksiyada bir xil nomli o'zgaruvchi ishlatsangiz ham, ular bir-biriga xalaqit bermaydi. Qiymatni funksiyalar o'rtasida uzatishning to'g'ri yo'li — parametr va `return`.

## Ko'p uchraydigan xatolar

Birinchi xato — funksiyani chaqirmasdan faqat nomini yozish: `kvadrat` boshqa, `kvadrat(3)` boshqa narsa. Ikkinchi xato — yordamchi funksiyada `return` ni unutish: natijada chaqirgan joyga `None` keladi va hisob buziladi. Uchinchi xato — standart qiymatli parametrni oddiy parametrdan oldin qo'yish: bu sintaksis xatosi. To'rtinchi xato — yordamchi funksiya nomini asosiy funksiya nomi bilan bir xil qoldirish: keyingisi oldingisini yopib qo'yadi. Masalada funksiya nomini o'zgartirmang: tizim aynan shu nom bilan chaqiradi, yordamchi funksiyalar nomini esa o'zingiz tanlaysiz.

Amaliy maslahat: yordamchi funksiya nomi u nima qilishini aytsin (`tub_mi`, `kvadrat`, `yigindi_hisobla`). Funksiya bitta ishni bajarsa, uni alohida sinash va boshqa masalada qayta ishlatish oson. Qiyin masalani yechishda avval qaysi kichik vazifalar kerakligini yozib chiqing, har birini alohida funksiya qiling va oxirida ularni asosiy funksiyada birlashtiring.
