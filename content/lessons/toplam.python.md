# To'plam va juftliklar: noyob elementlar bilan ishlash

Ro'yxatda bir xil element necha marta bo'lsa, shuncha marta turadi va tartibi muhim. Ba'zan esa faqat savol muhim: "bu element bormi?", "nechta turli son bor?". Bunday vazifalar uchun **to'plam** (`set`) bor: u takrorlanmaydigan elementlarni saqlaydi va elementni qidirishni juda tez bajaradi. Tartib esa saqlanmaydi, shuning uchun to'plamni chop etish yoki qaytarishdan oldin uni odatda `sorted` bilan ro'yxatga aylantiramiz.

## To'plam yaratish va tekshirish

`set(royxat)` ro'yxatdan to'plam yasaydi va takrorlarni olib tashlaydi. `len` noyob elementlar sonini beradi, `in` esa elementni tekshiradi. Element qo'shish uchun `add` ishlatiladi. Bo'sh to'plam `set()` ko'rinishida yoziladi: `{}` esa lug'atni bildiradi.

```python
sonlar = [3, 1, 3, 2, 1]
noyob = set(sonlar)
print(len(noyob))
print(2 in noyob)
noyob.add(10)
print(sorted(noyob))
```

## To'plamlar ustida amallar

Ikki to'plam ustida matematik amallar bor: `|` birlashma (hamma elementlar), `&` kesishma (ikkalasida bor), `-` ayirma (birinchida bor, ikkinchida yo'q). Natija yana to'plam bo'ladi, shuning uchun uni tartiblab ko'rsatamiz.

```python
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a | b))
print(sorted(a & b))
print(sorted(a - b))
```

## Juftlik (kortej)

Python'da `(x, y)` ko'rinishidagi **kortej** — o'zgarmas, tartiblangan juftlik (yoki uchlik). Uni ro'yxat kabi indeks bilan o'qish yoki bir qatorda bir nechta o'zgaruvchiga ajratish mumkin. Kortejni o'zgartirib bo'lmaydi, lekin uni to'plam elementi qilish mumkin, ro'yxatni esa mumkin emas.

```python
nuqta = (3, 4)
x, y = nuqta
print(x + y)
korilgan = set()
korilgan.add((1, 2))
print((1, 2) in korilgan)
```

## Ko'p uchraydigan xatolar

Birinchi xato — to'plamdan tartib kutish: u elementlarni har xil tartibda berishi mumkin, shuning uchun natijani `sorted` bilan tartiblang. Ikkinchi xato — `{}` bilan bo'sh to'plam yaratish: bu bo'sh lug'at, to'plam uchun `set()` yozing. Uchinchi xato — to'plamdan indeks bilan element olishga urinish: `noyob[0]` xato beradi, chunki to'plamda indeks yo'q. To'rtinchi xato — ro'yxatni to'plamga qo'shishga urinish: ro'yxat o'zgaruvchan bo'lgani uchun to'plam elementi bo'la olmaydi, uning o'rniga kortej ishlating. Qidirish tezligi muhim bo'lganda `in` ni ro'yxat o'rniga to'plamda ishlatish dasturni sezilarli tezlashtiradi.

To'plam qachon kerak? Birinchidan, takrorlarni olib tashlashda. Ikkinchidan, "bu element avval uchraganmi?" savoliga tez javob berishda: to'plamda `in` amali ro'yxatdagiga qaraganda ancha tez ishlaydi. Uchinchidan, ikki guruhning umumiy yoki farqli elementlarini topishda. Masalada tartib talab qilinsa, oxirida `sorted` bilan tartiblab qaytaring.

Shuni eslab qoling: to'plam ro'yxatni almashtirmaydi, faqat boshqa vazifaga xizmat qiladi.
