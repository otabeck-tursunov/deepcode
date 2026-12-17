# Matn: harflar ketma-ketligi bilan ishlash

Matn (satr) — qo'shtirnoq ichidagi belgilar ketma-ketligi: harf, raqam, bo'shliq, belgi. Ismlar, so'zlar, jumlalar — hammasi matn. Bu qadamda matnning har bir belgisiga murojaat qilish, qismini kesib olish va tayyor usullardan foydalanishni o'rganamiz.

## Uzunlik va indeks

`matn.length` belgilar sonini beradi, bo'shliq ham belgi hisoblanadi. Har bir belgining o'z o'rni, ya'ni indeksi bor va u **noldan** boshlanadi. Birinchi belgi `matn[0]`, oxirgisi `matn[matn.length - 1]`. Mavjud bo'lmagan indeks xato bermaydi, balki `undefined` qaytaradi, shuning uchun ehtiyot bo'ling.

```javascript
const soz = "salom";
console.log(soz.length);
console.log(soz[0], soz[soz.length - 1]);
for (const belgi of soz) {
  console.log(belgi);
}
```

`for...of` sikli matnning har bir belgisini ketma-ket beradi. Matnni to'g'ridan-to'g'ri o'zgartirib bo'lmaydi: `soz[0] = "S"` hech narsani o'zgartirmaydi. Yangi matn yasash kerak bo'ladi, masalan belgilarni yangi o'zgaruvchiga qo'shib borish orqali.

## Kesim va usullar

`slice(a, b)` a-indeksdan boshlab b-indeksgacha (b kirmaydi) qismni beradi. Ikkinchi qiymat berilmasa, oxirigacha olinadi. Matn bilan ishlash uchun tayyor usullar ko'p: `toLowerCase()` kichik harfga, `toUpperCase()` katta harfga o'tkazadi, `trim()` chetdagi bo'shliqlarni olib tashlaydi, `replaceAll(eski, yangi)` almashtiradi.

```javascript
const ism = "  Dilnoza Karimova ";
const toza = ism.trim();
console.log(toza.toUpperCase());
console.log(toza.slice(0, 7));
console.log(toza.replaceAll("a", "o"));
```

Esda tuting: bu usullar asl matnni o'zgartirmaydi, yangisini qaytaradi. Shuning uchun natijani o'zgaruvchiga saqlash yoki darhol ishlatish kerak.

## Qidirish, bo'lish va birlashtirish

`includes()` matn ichida boshqa matn borligini tekshiradi. `split()` matnni bo'laklarga ajratib massiv beradi, `join()` esa massivni yana bitta matnga yig'adi. Bu ikkisi birgalikda juda kuchli: masalan, jumladagi har bir so'zni qayta ishlash mumkin.

```javascript
const jumla = "kod yozish qiziq";
console.log(jumla.includes("yozish"));
const sozlar = jumla.split(" ");
console.log(sozlar.length);
console.log(sozlar.join("-"));
```

Palindrom, teskari matn, unlilar sanog'i kabi masalalarda odatda shu uchta narsa kerak bo'ladi: sikl bilan belgilarni ko'rish, kerak bo'lsa kichik harfga o'tkazish va natijani to'plovchida yig'ish. Katta-kichik harf farqlanishini unutmang: `"A"` va `"a"` — turli belgilar.

## Ko'p uchraydigan xatolar

Birinchi xato — indeksni bittaga adashtirish: oxirgi belgi `uzunlik - 1` indeksda turadi, `uzunlik` indeksda emas. Ikkinchi xato — usul natijasini saqlamaslik: `toza.strip()` yozib qo'yib, natijani hech qayerga yozmasangiz, hech narsa o'zgarmaydi. Uchinchi xato — katta va kichik harflarni farqlamaslik: "Ana" va "ana" taqqoslashda teng emas. To'rtinchi xato — bo'shliqlarni unutish: bo'shliq ham belgi, uni sanashda yoki taqqoslashda hisobga olish yoki olib tashlash kerak. Bo'sh matn har doim alohida chegara holati: uning uzunligi nol va birinchi belgisi yo'q.

Mustahkamlash uchun kichik topshiriq: matndagi bo'shliqlar sonini sanaydigan funksiya yozing va bo'sh matn bilan tekshiring.
