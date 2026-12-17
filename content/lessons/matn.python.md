# Matn: harflar ketma-ketligi bilan ishlash

Matn (satr) — qo'shtirnoq ichidagi belgilar ketma-ketligi: harf, raqam, bo'shliq, belgi. Ismlar, so'zlar, jumlalar — hammasi matn. Bu qadamda matnning har bir belgisiga murojaat qilish, qismini kesib olish va tayyor usullardan foydalanishni o'rganamiz.

## Uzunlik va indeks

`len(matn)` belgilar sonini beradi, bo'shliq ham belgi hisoblanadi. Har bir belgining o'z o'rni, ya'ni indeksi bor va u **noldan** boshlanadi. Birinchi belgi `matn[0]`, oxirgisi `matn[-1]`. Mavjud bo'lmagan indeks `IndexError` xatosini beradi.

```python
soz = "salom"
print(len(soz))
print(soz[0], soz[-1])
for belgi in soz:
    print(belgi)
```

Sikl matnning har bir belgisini ketma-ket beradi. Matnni to'g'ridan-to'g'ri o'zgartirib bo'lmaydi: `soz[0] = "S"` xato beradi. Yangi matn yasash kerak bo'ladi, masalan belgilarni yangi o'zgaruvchiga qo'shib borish orqali.

## Kesim va usullar

Kesim `matn[a:b]` a-indeksdan boshlab b-indeksgacha (b kirmaydi) qismni beradi. Chegaralardan biri tushib qolsa, boshidan yoki oxirigacha olinadi. Matn bilan ishlash uchun tayyor usullar ko'p: `lower()` kichik harfga, `upper()` katta harfga o'tkazadi, `strip()` chetdagi bo'shliqlarni olib tashlaydi, `replace(eski, yangi)` almashtiradi.

```python
ism = "  Dilnoza Karimova "
toza = ism.strip()
print(toza.upper())
print(toza[:7])
print(toza.replace("a", "o"))
```

Esda tuting: bu usullar asl matnni o'zgartirmaydi, yangisini qaytaradi. Shuning uchun natijani o'zgaruvchiga saqlash yoki darhol ishlatish kerak.

## Qidirish, bo'lish va birlashtirish

`in` operatori matn ichida boshqa matn borligini tekshiradi. `split()` matnni bo'laklarga ajratib ro'yxat beradi, `join()` esa ro'yxatni yana bitta matnga yig'adi. Bu ikkisi birgalikda juda kuchli: masalan, jumladagi har bir so'zni qayta ishlash mumkin.

```python
jumla = "kod yozish qiziq"
print("yozish" in jumla)
sozlar = jumla.split(" ")
print(len(sozlar))
print("-".join(sozlar))
```

Palindrom, teskari matn, unlilar sanog'i kabi masalalarda odatda shu uchta narsa kerak bo'ladi: sikl bilan belgilarni ko'rish, kerak bo'lsa kichik harfga o'tkazish va natijani to'plovchida yig'ish. Katta-kichik harf farqlanishini unutmang: `"A"` va `"a"` — turli belgilar.

## Ko'p uchraydigan xatolar

Birinchi xato — indeksni bittaga adashtirish: oxirgi belgi `uzunlik - 1` indeksda turadi, `uzunlik` indeksda emas. Ikkinchi xato — usul natijasini saqlamaslik: `toza.strip()` yozib qo'yib, natijani hech qayerga yozmasangiz, hech narsa o'zgarmaydi. Uchinchi xato — katta va kichik harflarni farqlamaslik: "Ana" va "ana" taqqoslashda teng emas. To'rtinchi xato — bo'shliqlarni unutish: bo'shliq ham belgi, uni sanashda yoki taqqoslashda hisobga olish yoki olib tashlash kerak. Bo'sh matn har doim alohida chegara holati: uning uzunligi nol va birinchi belgisi yo'q.

Mustahkamlash uchun kichik topshiriq: matndagi bo'shliqlar sonini sanaydigan funksiya yozing va bo'sh matn bilan tekshiring.
