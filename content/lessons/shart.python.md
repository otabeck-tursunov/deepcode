# Shart: dastur qaror qabul qiladi

Hozircha dasturimiz har safar bir xil yo'l bilan ketardi. Haqiqiy dasturlar esa vaziyatga qarab turlicha harakat qiladi: parol to'g'ri bo'lsa kiritadi, noto'g'ri bo'lsa rad etadi. Buning uchun shart operatori `if` ishlatiladi. Bu qadamda taqqoslash, mantiqiy amallar va chegara holatlarini o'rganamiz.

## Taqqoslash va if

Taqqoslash amallari javob sifatida `True` yoki `False` beradi: `==` teng, `!=` teng emas, `<` kichik, `>` katta, `<=` kichik yoki teng, `>=` katta yoki teng. Esda tuting: bitta `=` qiymat beradi, ikkita `==` esa solishtiradi. `if` dan keyin shart, so'ng ikki nuqta yoziladi, bajariladigan qatorlar esa to'rt bo'shliq bilan suriladi.

```python
harorat = 31
if harorat > 30:
    print("Issiq")
elif harorat > 15:
    print("Iliq")
else:
    print("Sovuq")
```

Python shartlarni yuqoridan pastga tekshiradi va birinchi to'g'risini bajaradi, qolganlariga qaramaydi. `elif` — "aks holda, agar" degani, `else` esa hech biri to'g'ri kelmagan holat uchun.

## and, or, not

Bir nechta shartni birlashtirish mumkin. `and` ikkala shart to'g'ri bo'lsa, `or` kamida bittasi to'g'ri bo'lsa, `not` esa javobni teskarisiga o'giradi. Masalan, yosh 18 dan katta va hujjat bor bo'lsa, kirishga ruxsat beramiz.

```python
yosh = 20
hujjat = True
if yosh >= 18 and hujjat:
    print("Kirish mumkin")
if not hujjat or yosh < 18:
    print("Kirish mumkin emas")
```

Murakkab shartni qavs bilan ajratib yozish o'qishni osonlashtiradi. Shuningdek, shartning o'zi `True` yoki `False` bo'lgani uchun uni to'g'ridan-to'g'ri `return` qilish mumkin: `return yosh >= 18`.

## Chegara holatlari

Shart yozganda eng ko'p xato chegarada bo'ladi. `yosh > 18` va `yosh >= 18` bir-biridan faqat 18 yoshli odamda farq qiladi. Shuning uchun har doim chegaradagi qiymatlarni tekshiring: nol, bo'sh qiymat, eng kichik va eng katta son. Kabisa yil masalasida ham tartib muhim: avval eng aniq shart (400 ga bo'linish), keyin umumiyroqlari tekshiriladi.

```python
def toifa(yosh):
    if yosh < 13:
        return "bola"
    if yosh < 18:
        return "o'smir"
    return "katta"

print(toifa(12), toifa(13), toifa(18))
```

Bu funksiyada `else` shart emas: `return` funksiyani to'xtatadi, shuning uchun keyingi qatorlarga faqat oldingi shartlar bajarilmaganda yetib boriladi. Masalalarda har safar o'zingizdan so'rang: "Eng chekka qiymatda kodim nima qiladi?"

## Ko'p uchraydigan xatolar

Birinchi xato — teng belgisini adashtirish: shartda qiymat berish belgisi emas, taqqoslash belgisi kerak. Ikkinchi xato — shartlar tartibi: agar umumiy shartni oldin yozsangiz, aniqroq shartlarga navbat yetmay qoladi. Uchinchi xato — chegarani noto'g'ri tanlash, ya'ni `>` o'rniga `>=` yozish yoki aksincha. Shartni yozgach, uni uchta qiymat bilan sinab ko'ring: chegaradan pastda, aynan chegarada va chegaradan yuqorida. Shunda ko'pchilik xatolar darhol ko'rinadi.

Mustahkamlash uchun kichik topshiriq: sonning musbat, manfiy yoki nol ekanini aytadigan funksiya yozing. Keyin uni -1, 0 va 1 qiymatlari bilan tekshiring.
