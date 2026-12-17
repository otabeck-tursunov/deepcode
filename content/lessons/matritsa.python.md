# Ichma-ich ro'yxatlar: jadval va matritsa

Ro'yxat elementi sifatida boshqa ro'yxat ham bo'lishi mumkin. Shunday tuzilma jadvalni ifodalaydi: tashqi ro'yxat qatorlardan, har bir ichki ro'yxat esa shu qatordagi sonlardan iborat. Maktab jadvali, o'yin maydoni, rasmning piksellari, sinf baholari — hammasi shunday saqlanadi. Bunday jadval **matritsa** deyiladi. Bu qadamda matritsa elementiga murojaat qilish, uni sikl bilan aylanish va yangisini yasashni o'rganamiz.

## Element va o'lcham

Matritsadagi elementni ikki indeks bilan olamiz: avval qator, keyin ustun: `m[qator][ustun]`. Qatorlar soni `len(m)`, ustunlar soni esa birinchi qatorning uzunligi: `len(m[0])`. Indekslar, odatdagidek, noldan boshlanadi.

```python
m = [[1, 2, 3],
     [4, 5, 6]]
print(m[1][2])
print(len(m), len(m[0]))
```

## Ikki sikl bilan aylanish

Hamma elementni ko'rish uchun ichma-ich ikkita sikl yoziladi: tashqisi qatorlarni, ichkisi shu qatorning ustunlarini aylanadi. Shu usul bilan yig'indi, eng katta qiymat yoki sanoq hisoblash mumkin. Ustun bo'yicha ishlash uchun esa tashqi siklni ustunlar bo'yicha yuritamiz va har safar barcha qatorlarning shu ustunidagi elementini olamiz.

```python
m = [[1, 2, 3],
     [4, 5, 6]]
yigindi = 0
for qator in m:
    for son in qator:
        yigindi += son
print(yigindi)

ustun_yigindilari = []
for j in range(len(m[0])):
    s = 0
    for i in range(len(m)):
        s += m[i][j]
    ustun_yigindilari.append(s)
print(ustun_yigindilari)
```

## Yangi matritsa yasash

Yangi matritsani qator-qator yig'ib yasaymiz: har qator uchun bo'sh ro'yxat ochib, unga elementlarni qo'shamiz, so'ng uni natijaga joylaymiz. Masalan, transponirlashda (qator va ustunlarni almashtirishda) yangi matritsaning `j`-qatori eskisining `j`-ustuniga teng bo'ladi.

```python
m = [[1, 2, 3],
     [4, 5, 6]]
t = []
for j in range(len(m[0])):
    qator = []
    for i in range(len(m)):
        qator.append(m[i][j])
    t.append(qator)
print(t)
```

## Ko'p uchraydigan xatolar

Birinchi xato — indekslarni almashtirish: `m[ustun][qator]` yozib, chegaradan chiqib ketish. Ikkinchi xato — bo'sh matritsani hisobga olmaslik: `m[0]` bo'sh ro'yxatda xato beradi, shuning uchun o'lchamni olishdan oldin matritsa bo'sh emasligini tekshiring. Uchinchi xato — Python'da `[[0] * 3] * 2` yozib, bir xil qatorni ikki marta nusxalash: ikkala qator bitta ro'yxatga ishora qiladi va birini o'zgartirsangiz, ikkinchisi ham o'zgaradi. Yangi qatorlarni siklda alohida yasang. To'rtinchi xato — qator va ustun sonlarini adashtirish: kvadrat bo'lmagan matritsada ular teng emas.

Matritsa masalalarida avval kichik misolni qog'ozga chizing: 2 qator va 3 ustunli jadval. Qaysi element qaysi indeksda turishini yozib chiqsangiz, ichki va tashqi sikl chegaralarini adashtirmaysiz. Kvadrat matritsada qator va ustunlar soni teng, diagonal elementlarning ikkala indeksi ham bir xil bo'ladi. Natija ham matritsa bo'lsa, yangi ro'yxatni siklda yig'ing va asl matritsani o'zgartirmang.
