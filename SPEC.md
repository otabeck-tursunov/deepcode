# Deepcode — texnik topshiriq (2-versiya)

"Deepcode" — loyiha nomi (avval vaqtinchalik "Yechim" edi). U faqat `client/src/config.js` faylida yoziladi, istalgan payt almashtiriladi.

## 1. Maqsad

Python va JavaScript'ni o'zbek tilida o'rganish tizimi: dars, masala, kartochka, quiz va reyting.

**Asosiy tamoyil:** tizim **mustaqil o'rganuvchi** uchun to'liq ishlaydi. Guruh va ustoz qo'shimcha qatlam, ularsiz ham hech bir bo'lim yopilmaydi.

| Foydalanuvchi | Nima oladi |
|---|---|
| Mustaqil o'rganuvchi | O'quv yo'li, masalalar, kartochkalar, kunlik quiz, do'sti bilan duel, umumiy reyting |
| Guruh o'quvchisi | Yuqoridagilarning hammasi, ustiga vazifalar, sinf quizi, guruh reytingi |
| Ustoz | Guruh ochish, vazifa berish, natijalarni ko'rish, sinf quizini o'tkazish |

Qismlar bir-biriga bog'langan: quizdagi xato savol kartochkaga aylanadi, ko'p xato qilingan mavzudan masala tavsiya qilinadi, hammasi bitta kalendar va reytingda ko'rinadi.

Boshlanish hajmi: 30–300 foydalanuvchi. Ko'pchilik telefondan ham kiradi deb hisoblaymiz.

## 2. Ro'yxatdan o'tish va rollar

### 2.1. Oson kirish

Maqsad: birinchi masalagacha **1 daqiqadan kam** vaqt.

1. **Sinab ko'rish.** Birinchi qadamdagi 3 ta masala ro'yxatdan o'tmasdan ochiq. Yozilgan kod `localStorage` da turadi va akkaunt ochilganda o'ziga o'tadi.
2. **Tezkor ro'yxat.** Faqat 2 ta maydon: **ism** (taxallus ham bo'ladi) va **parol**. Login avtomatik yasaladi va katta harflarda ko'rsatiladi (`ali.karimov`, band bo'lsa `ali.karimov2`), xohlasa o'zgartiradi.
3. **Telegram bot orqali.** Saytda bitta tugma, parolsiz. Foydalanuvchi botda **Start** bosadi va saytga qaytadi, kirish avtomatik bajariladi. Bir martalik token (5 daqiqa), brauzerga bog'langan maxfiy kalit bilan; bot qaysi brauzerdan kirilganini yozadi va `/chiqish` bilan hamma qurilmadan chiqarish mumkin. Bot long polling bilan ishlaydi (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`). Telefon raqami **so'ralmaydi**. Bazaga faqat `telegram_id` va ism yoziladi. (Avvalgi OpenID Connect va "Login Widget" varianti bekor qilindi.)

Keyin ikkita savol, har biri bitta bosish bilan: "Qaysi til?" va "Tajribangiz?" (noldan, biroz bilaman, erkin yozaman). Javobga qarab o'quv yo'lining boshlanish qadami tanlanadi.

Qoidalar:
- Parol kamida 8 belgi, boshqa talab yo'q. "Parolni ko'rsatish" tugmasi bor.
- Kirish 90 kun saqlanadi. Parol almashsa, eski kirishlar bekor bo'ladi (`token_version`).
- O'zbekcha va kirillcha ismlar loginga to'g'ri o'giriladi: `O'tkir` → `otkir`, `Шахзод` → `shahzod`.
- Parolni tiklash: Telegram ulangan bo'lsa shu orqali, guruhda bo'lsa ustoz vaqtinchalik parol beradi. Profilda "Telegram'ni ulang" eslatmasi turadi.
- Ro'yxatdan o'tishda email, telefon va tug'ilgan sana so'ralmaydi: foydalanuvchilar orasida voyaga yetmaganlar bor. Profil rasmi va qisqa bio (160 belgi) **ixtiyoriy**, faqat tizimga kirganlar ko'radi; admin nomaqbulini olib tashlay oladi.
- Ro'yxat cheklovi IP bo'yicha soatiga 60 ta. Kamroq qo'yilmaydi, chunki butun sinf bitta Wi-Fi'dan kiradi.

### 2.2. Guruhga qo'shilish (ixtiyoriy)

Havola yoki QR kod: `/g/K7M2QX`. Akkaunti bor odam bir bosishda qo'shiladi, yo'q odam tezkor ro'yxatdan o'tib avtomatik guruhga tushadi. Guruhdan chiqsa ham progressi saqlanadi.

### 2.3. Rollar

`learner` (hamma), `teacher` (guruh ochadi), `admin` (ustoz huquqini beradi, nomaqbul ismni almashtiradi). Birinchi admin `npm run create-admin` bilan yaratiladi.

## 3. Texnologiyalar

| Qism | Tanlov | Nega |
|---|---|---|
| Frontend | React + Vite (JavaScript), React Router | Full Stack dasturidagi stek |
| Dizayn | Tailwind CSS | Mobil interfeys tez chiqadi |
| Kod muharriri | CodeMirror 6 | Telefonda ishlaydi |
| Tezkor natija | Brauzer: Pyodide 314.0.8 va Web Worker | Bir zumda, serversiz |
| Yakuniy tekshiruv | Alohida `judge` servisi: Node + Deno (`npm i deno`) | Soxtalashtirib bo'lmaydi, VPS kerak emas |
| Takrorlash | `ts-fsrs` | Tayyor FSRS algoritmi |
| Backend | Node.js + Express, Zod | REST API, har so'rov tekshiriladi |
| Real-time | Socket.IO | Quiz xonalari |
| Baza | PostgreSQL, `pg`, SQL migratsiya fayllari | ORM'siz, SQL ko'rinib turadi |
| Kirish | JWT (httpOnly, SameSite=Lax cookie) + bcrypt | Socket.IO ham shu cookie bilan taniydi |
| Testlar | `node --test` | Qo'shimcha kutubxonasiz |
| Joylash | Render: `web` va `judge` servislari + PostgreSQL | Express frontendni ham beradi |

Yangi kutubxona qo'shishdan oldin sababi aytiladi va ruxsat so'raladi.

## 4. Papkalar

```
deepcode/
  SPEC.md   CLAUDE.md
  client/    src/pages/  src/components/  src/lib/runner.js  src/config.js
  server/    src/routes/  src/services/  src/sockets/  src/db/migrations/  runner/  test/
  judge/     judge.mjs  child-js.mjs  child-py.mjs  server.mjs  test/
  content/
    steps.json      o'quv yo'li qadamlari
    tags.json       teglar ro'yxati
    lessons/<step>.<til>.md
    problems/<slug>/  problem.json  statement.md  hints.md  starter.*  solution.*
    cards/<step>.json
    quizzes/<slug>.json
  scripts/   check-content.js  create-admin.js
```

Kontent fayllarda turadi, bazada faqat `slug` va `id` saqlanadi. **Chiqarilgan `slug` va `id` o'zgartirilmaydi**, aks holda progress uziladi.

## 5. Masalalar

### 5.1. Tartib: o'rganish qadami bo'yicha, osondan qiyinga

Har masala bitta **qadamga** tegishli. Ro'yxat doim shunday tartiblanadi: qadam → qadam ichida Easy, Medium, Hard → `order`.

| Qadam | `step` | Easy | Medium | Hard | Jami |
|---|---|---|---|---|---|
| 1. Asoslar (o'zgaruvchi, amal, `return`) | `asoslar` | 3 | 0 | 0 | 3 |
| 2. Shart | `shart` | 2 | 1 | 0 | 3 |
| 3. Sikl | `sikl` | 2 | 2 | 0 | 4 |
| 4. Matn | `matn` | 2 | 2 | 0 | 4 |
| 5. Ro'yxat / massiv | `royxat` | 2 | 1 | 1 | 4 |
| 6. Lug'at / obyekt | `lugat` | 1 | 0 | 1 | 2 |
| **Birinchi to'plam** | | **12** | **6** | **2** | **20** |

- **Har qadam Easy masaladan boshlanadi.** Masala faqat shu va oldingi qadamlardagi bilimni talab qiladi.
- Easy — bitta fikr, 5 qatorgacha. Medium — ikki fikrni birlashtirish. Hard — uch va undan ortiq fikr yoki samarali yechim.
- Qadamlar qulflanmaydi. Oldinga o'tgan odamga "Avval Sikl qadamini tugatish tavsiya qilinadi" deb aytiladi, lekin ruxsat beriladi.
- "Keyingi masala" tugmasi joriy qadamdagi birinchi yechilmagan masalani ochadi. Bitta masalada 5 marta yiqilgan odamga shu tegdagi osonrog'i taklif qilinadi.

### 5.2. Teglar

Qadam bitta, teg esa 2–4 ta. Teglar faqat `content/tags.json` dan olinadi, erkin yozilmaydi.

```json
[
  { "id": "sikl", "title": "Sikl", "step": "sikl" },
  { "id": "matn", "title": "Matn", "step": "matn" },
  { "id": "royxat", "title": "Ro'yxat", "step": "royxat" },
  { "id": "qidirish", "title": "Qidirish", "step": "sikl" },
  { "id": "chegara-holati", "title": "Chegara holati", "step": "shart" }
]
```

- Tegning `step` maydoni uni qaysi qadamdan boshlab ishlatish mumkinligini bildiradi. Masalada o'z qadamidan **keyingi** teg bo'lsa, `check:content` xato beradi. Shu bilan 2-qadam masalasiga tasodifan lug'at tushib qolmaydi.
- Filtrda bir nechta teg tanlansa, **hammasi bor** masalalar chiqadi. Har teg yonida progress turadi: `Sikl 3/7`.
- Filtrlar (teg, qadam, qiyinlik, holat, til) URL'da saqlanadi, shuning uchun havolani ulashsa bo'ladi: `/masalalar?teg=sikl,matn&qiyinlik=easy`.
- Masala sahifasida teglar yopiq turadi ("Teglarni ko'rsatish"), chunki ular yechimga ishora beradi.

### 5.3. Masala sahifasi

- Kompyuterda: chapda shart, o'ngda muharrir, pastda natija. Telefonda "Shart", "Kod", "Natija" tablari.
- Telefonda klaviatura ustida belgilar qatori: `Tab ( ) [ ] { } : = " '`.
- Har til uchun kod alohida saqlanadi (`localStorage`).
- **Tekshirish** namuna testlarni brauzerda ishga tushiradi. **Yuborish** ochiq testlarni brauzerda darhol, hamma testlarni esa serverda tekshiradi.
- **Yordam** (ustozi yo'qlar uchun): 2 bosqichli maslahat, ball kamaymaydi. Masala yechilgach yoki 5 urinishdan keyin namuna yechim va izohi ochiladi. Yechmasdan oldin yechimni ochsa, o'sha masaladan ball berilmaydi.

| `status` | Ekranda | Qo'shimcha |
|---|---|---|
| `accepted` | Qabul qilindi | Keyingi masala tugmasi |
| `wrong_answer` | Javob noto'g'ri | Birinchi yiqilgan ochiq test: kirish, kutilgan, sizniki |
| `runtime_error` | Kodda xato | Qator raqami va o'zbekcha izoh |
| `time_limit` | Vaqt tugadi | "Cheksiz sikl bo'lishi mumkin" |
| `memory_limit` | Xotira tugadi | |

- Yopiq testda yiqilsa, faqat kirish qiymati ko'rsatiladi: "Chegara holatini tekshiring".
- Funksiya hech narsa qaytarmasa: "Funksiya hech narsa qaytarmadi. `return` yozdingizmi?"
- `print` va `console.log` natijasi alohida ko'rsatiladi (10 000 belgigacha).
- Ko'p uchraydigan xatolarga o'zbekcha bir qatorlik izoh, ostida asl matn. Python: `SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `IndexError`, `KeyError`. JavaScript: `SyntaxError`, `ReferenceError`, `TypeError`, `RangeError`.

### 5.4. Masala formati

Testlar ikkala til uchun bitta. Qiymatlar faqat JSON turlari. `sample` — shartda ko'rinadi, belgisiz — yiqilganda ko'rinadi, `secret` — **brauzerga hech qachon yuborilmaydi**, faqat server tekshiradi.

```json
{
  "slug": "eng-uzun-soz",
  "title": "Eng uzun so'z",
  "step": "royxat",
  "order": 1,
  "difficulty": "easy",
  "tags": ["royxat", "matn", "qidirish"],
  "fn": { "python": "eng_uzun_soz", "javascript": "engUzunSoz" },
  "timeLimitMs": 2000,
  "tests": [
    { "args": [["olma", "anor", "tarvuz"]], "expected": "tarvuz", "sample": true },
    { "args": [["kod", "bit"]], "expected": "kod", "sample": true },
    { "args": [[]], "expected": "" },
    { "args": [["a"]], "expected": "a" },
    { "args": [["uy", "hovli", "ko'cha"]], "expected": "ko'cha" },
    { "args": [["", "", "x"]], "expected": "x", "secret": true },
    { "args": [["uzoq", "yaqin", "keyin"]], "expected": "yaqin", "secret": true }
  ]
}
```

```python
# solution.py
def eng_uzun_soz(sozlar):
    eng_uzun = ""
    for soz in sozlar:
        if len(soz) > len(eng_uzun):
            eng_uzun = soz
    return eng_uzun
```

```javascript
// solution.js
function engUzunSoz(sozlar) {
  let engUzun = "";
  for (const soz of sozlar) {
    if (soz.length > engUzun.length) engUzun = soz;
  }
  return engUzun;
}
```

Solishtirish: `6` va `6.0` teng, kasr sonlar `1e-9` aniqlikda, `true` va `1` teng emas, massivda tartib muhim.

### 5.5. Kontent qoidalari (`npm run check:content`)

- Matn o'zbekcha va o'zimizniki. LeetCode yoki boshqa saytdan ko'chirilmaydi.
- Har masalada kamida 2 ta `sample`, 2 ta oddiy, 2 ta `secret` test, jumladan chegara holati.
- Ikkala tildagi `solution` hamma testdan o'tadi.
- Qadam Easy'dan boshlanadi, teglar ro'yxatda bor va qadamga mos.
- `output` kartochka va savollardagi kod haqiqatan ishga tushiriladi va yozilgan javobga teng chiqadi.
- Python va JavaScript'da tabiiy farq qiladigan testlar yozilmaydi (manfiy son bilan `%`, 2^53 dan katta son).

### 5.6. Problems Solved

Masala ikkala tilda yechilsa ham umumiy hisobda **1 ta**. Profilda qiyinlik (`yechilgan / bor`), til va qadam bo'yicha alohida ko'rinadi.

## 6. Kodni xavfsiz ishga tushirish

Kod ikki joyda ishlaydi: brauzerda (tez natija uchun) va `judge` servisida (ball uchun). **Asosiy `web` serverida hech qachon ishga tushirilmaydi.**

### 6.1. Brauzer

| Qoida | Tafsilot |
|---|---|
| Vaqt | Har test uchun `timeLimitMs`, oshsa worker `terminate()` qilinadi |
| Tarmoq yopiq | Worker fayllari o'z CSP sarlavhasi bilan beriladi, kod API'ga so'rov yubora olmaydi |
| Kutilgan javob | Worker'ga yuborilmaydi, solishtirish asosiy oynada |
| Pyodide | O'z serverimizdan `/pyodide/314.0.8/`, siqilgan (taxminan 6,4 MB), bir yillik kesh bilan, faqat Python tanlanganda yuklanadi |

```
/runner/js-worker.js  →  default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'
/runner/py-worker.js  →  default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src ${APP_ORIGIN}/pyodide/
```

Sarlavhalar majburiy. Ustoz o'quvchi kodini o'z akkauntida ochib ishga tushiradi, sarlavhasiz o'sha kod ustoz nomidan so'rov yubora oladi. Ishlab chiqishda Vite `/api`, `/runner`, `/pyodide`, `/socket.io` ni Express'ga proxy qiladi.

### 6.2. `judge` servisi

Har yuborilgan yechim uchun alohida Deno jarayoni ochiladi. Unga tarmoq, fayl, muhit o'zgaruvchisi va buyruq ishga tushirish **ruxsati berilmaydi** (Python uchun faqat Pyodide papkasini o'qish ochiq).

| Chegara | Qiymat |
|---|---|
| Vaqt | har test uchun `timeLimitMs`, jarayon tayyorlanishi uchun 20 soniya |
| Xotira | 400 MB, oshsa jarayon o'chiriladi |
| Chiqish hajmi | 1 MB |
| Bir vaqtda | 1 ta jarayon, qolganlari navbatda |

- `judge` alohida Render servisi. Unda **baza manzili va maxfiy kalitlar bo'lmaydi**, faqat `JUDGE_TOKEN`. Himoya teshilsa ham, o'g'irlaydigan narsa yo'q.
- `judge` ga kutilgan javob yuborilmaydi. U faqat natijani qaytaradi, solishtirishni `web` qiladi.
- Yuborilgan yechim: darhol brauzer natijasi ko'rinadi, ostida "Tekshirilmoqda". Server tasdiqlagach ball tushadi. Sinovda JavaScript 0,1 soniyadan kam, Python 2 soniyacha oldi.
- `finished` holatida `web` natijalarni solishtiradi: har test uchun **aynan bitta** natija kelishi va hammasi to'g'ri bo'lishi shart. `output_limit` ekranda `runtime_error` bo'lib chiqadi.
- `judge` o'z `package.json` fayliga ega, npm workspace ichiga kirmaydi: Deno'ga Pyodide papkasining haqiqiy (havola emas) yo'li kerak.
- Xotira nazorati Linux'da ishlaydi (`/proc`). Windows'da ishlab chiqishda u o'chiq bo'ladi, vaqt chegarasi esa ishlaydi.
- `judge` javob bermasa, yechim navbatda qoladi va keyin tekshiriladi. O'quvchi o'qishda davom etaveradi.

Namuna kodlar A va B ilovalarda. Chrome va Linux'da sinalgan. Safari (iPhone), Firefox, Android va Render'ning o'zi tegishli bosqichda tekshiriladi.

## 7. Mustaqil o'rganish

### 7.1. O'quv yo'li

Har qadam to'rt qismdan iborat: **dars → kartochkalar → masalalar → qadam testi**.

- **Dars:** 300–500 so'zli o'zbekcha matn va 2–3 ta kod namunasi. Namunalarni shu yerning o'zida o'zgartirib ishga tushirsa bo'ladi.
- **Qadam tugadi**, agar kartochkalar bir marta ko'rilgan, Easy va Medium masalalar yechilgan va testdan 70% olingan bo'lsa. Hard ixtiyoriy.
- Python va JavaScript yo'llari alohida yuriladi. Ikkinchi tilni boshlagan odamga `compare` kartochkalari birinchi beriladi.

### 7.2. "Bugun" sahifasi

Ustoz bo'lmasa ham har kuni tayyor reja chiqadi:

1. Bugungi kartochkalar
2. Yo'ldagi keyingi bitta masala
3. Kunlik quiz (5 savol)

Guruhda bo'lsa, tepasida ustoz vazifalari qo'shiladi. Uchala ish tugasa, kun "to'liq" belgilanadi.

## 8. Kartochkalar

| `type` | Old tomoni | Orqa tomoni |
|---|---|---|
| `term` | Atama yoki savol | Qisqa izoh va kod |
| `output` | "Bu kod nima chiqaradi?" | Natija va sababi |
| `blank` | Bitta bo'sh joyli kod | To'ldirilgan kod |
| `compare` | Python kodi | JavaScript'dagi ko'rinishi (yoki aksincha) |

- Tugmalar: **Bilmadim** (Again), **Qiynaldim** (Hard), **Bildim** (Good). Keyingi sanani `ts-fsrs` hisoblaydi.
- Yangi kartochkalar kuniga eng ko'pi 10 ta, faqat ochilgan qadamlardan. Takrorlash cheklanmaydi.
- Quizda xato qilingan savol avtomatik kartochkaga aylanadi, id'si `quiz:<savol id>`.

```json
{ "id": "py-royxat-003", "type": "output", "language": "python", "step": "royxat",
  "tags": ["royxat"], "front": "Bu kod nima chiqaradi?",
  "code": "a = [1, 2]\nb = a\nb.append(3)\nprint(a)", "back": "[1, 2, 3]",
  "explanation": "b yangi ro'yxat emas, a bilan bitta ro'yxatga ishora qiladi." }
```

## 9. Quizlar

### 9.1. Rejimlar

| Rejim | Kimga | O'yinchilar | Ball |
|---|---|---|---|
| **Mashq** | Hamma, istalgan payt | 1 | Yo'q |
| **Kunlik** | Hamma, kuniga 1 marta, 5 ta bir xil savol | 1 | Umumiy reytingga |
| **Duel** | Havola bilan do'stini chaqiradi | 2–4 | Yo'q, faqat g'alabalar soni |
| **Sinf** | Ustoz ochadi, ekrani proyektorda | 2–40 | Faqat guruh reytingiga |

Duelga ball berilmaydi: aks holda ikki do'st kun bo'yi ball yig'ib oladi.

### 9.2. O'yin

`lobby` → `question` → `reveal` → (`question` ...) → `finished`. Holatni faqat server o'zgartiradi. Duelda keyingi savolga 5 soniyadan keyin o'zi o'tadi, sinfda ustoz bosadi. Xona kodi 6 belgi, `0 O 1 I L` ishlatilmaydi.

```
to'g'ri javob:  500 + round(500 * (1 - sarflangan_ms / limit_ms))
noto'g'ri yoki javobsiz:  0
```

- Vaqtni server o'lchaydi. Tarmoq uchun qo'shimcha 500 ms qabul qilinadi, hisobda `limit_ms` dan oshmaydi.
- Teng ballda to'g'ri javobi ko'p, keyin vaqti kam o'yinchi yuqorida.

### 9.3. Socket hodisalari

| Yo'nalish | Hodisa | Ma'lumot |
|---|---|---|
| → server | `room:create`, `room:join` | `quizSlug, mode, groupId?`; `code` |
| → server | `room:start`, `room:next` | faqat xona egasi |
| → server | `answer:submit` | `questionId, choice` (bir marta) |
| ← client | `room:state` | to'liq holat: kirganda va qayta ulanganda |
| ← client | `question:show` | `index, total, id, prompt, code, options, limitMs, remainingMs` |
| ← client | `question:reveal` | `correct, explanation, counts, myPoints, myPlace, top5` |
| ← client | `room:finished` | o'rinlar, xatolar, tavsiya qilingan masala |

`question:show` va kunlik quiz javobida to'g'ri variant **bo'lmaydi**.

### 9.4. Uzilishlar

O'yinchi uzilsa, bali saqlanadi va qaytganda davom etadi. Bir akkaunt ikki oynada ochilsa, oxirgisi ishlaydi. Xona egasi 2 daqiqa qaytmasa, o'yin tugaydi va natija saqlanadi. Xonalar server xotirasida turadi, shuning uchun dars paytida deploy qilinmaydi.

```json
{ "id": "js-massiv-001", "step": "royxat", "tags": ["royxat"], "prompt": "Natija nima?",
  "code": "console.log([1, 2, 3].length)", "options": ["2", "3", "4", "undefined"],
  "correct": 1, "explanation": "length elementlar sonini beradi.", "seconds": 15 }
```

## 10. Reyting

Reyting tizimga kirgan **hammaga to'liq ko'rinadi**. Internetga (kirmaganlarga va qidiruv tizimlariga) ochilmaydi.

### 10.1. Ball qoidalari

| Manba | Ball | Umumiy reyting | Guruh reytingi |
|---|---|---|---|
| Masala birinchi marta yechildi | Easy 10, Medium 20, Hard 40 | ✓ | ✓ |
| Shu masala ikkinchi tilda | 5, 10, 20 | ✓ | ✓ |
| Bugungi kartochkalar navbati tugatildi | 5 | ✓ | ✓ |
| Kunlik quiz | har to'g'ri javobga 1, eng ko'pi 5 | ✓ | ✓ |
| Sinf quizi: qatnashdi (savollarning yarmiga javob berdi) | 5 | — | ✓ |
| Sinf quizi: 1, 2, 3-o'rin (kamida 4 o'yinchi) | yana 15, 10, 5 | — | ✓ |
| Ustoz vazifasi muddatida to'liq bajarildi | 15 | — | ✓ |

**Adolat qoidasi:** umumiy reytingga faqat **hamma** ololadigan ball kiradi. Guruhdagi qo'shimcha ballar mustaqil o'rganuvchini orqada qoldirmaydi.

### 10.2. Ko'rinish

- Davr: **Hafta** (standart), Oy, Umumiy. Hafta dushanba 00:00 da (Toshkent) noldan boshlanadi, yangi kelgan odamda ham g'olib bo'lish imkoni bor.
- Doira: **Hamma** yoki **Guruhim** (guruhda bo'lsa standart).
- Qatorda: o'rin, ism, unvon, ball, o'tgan haftaga nisbatan o'zgarish. Ism bosilsa, ommaviy profil ochiladi.
- O'z qatori doim ekranda turadi. Ro'yxat 50 tadan yuklanadi, "Mening o'rnim" tugmasi bor.
- Teng ball — teng o'rin: 1, 2, 2, 4. Davrda ball olmaganlar ro'yxatga kirmaydi.
- Pastdagilar qizil rang yoki maxsus belgi bilan ajratilmaydi.
- **Hafta yakuni:** birinchi uchlik va **"Eng ko'p o'sgan"** (o'tgan haftaga nisbatan eng ko'p ball qo'shgan). O'rtadagilarga ham maqsad beradi.

**Unvonlar** (umumiy ball bo'yicha, pasaymaydi): Boshlovchi 0, Izlanuvchi 100, Yechuvchi 300, Usta 700, Grossmeyster 1500.

### 10.3. Halollik

- Masala bali faqat `judge` tasdiqlagach tushadi.
- Bir ish uchun ball bir marta beriladi, buni bazadagi unikal indeks ta'minlaydi.
- Medium va Hard masalada ikki odamning kodi (izoh va bo'shliqlarsiz) bir xil bo'lsa, ustoz yoki adminga "o'xshash kod" ko'rinadi. Ball avtomatik olinmaydi, qaror odamniki.
- Har kim sozlamada o'zini reytingdan yashira oladi. Admin ham yashirishi mumkin.

### 10.4. Texnik

Ballar `point_events` jadvaliga qo'shib boriladi, yig'indi ustuni saqlanmaydi. Sinalgan so'rovlar D ilovada.

## 11. Profil va faollik kalendari

Profilda: ism, unvon, umumiy va haftalik ball, Problems Solved (Easy/Medium/Hard halqasi), faollik kalendari, qadamlar va teglar bo'yicha progress, quiz tarixi.

**Ommaviy profilda** (boshqalar ko'radi): ism, unvon, Problems Solved, kalendar, g'alabalar. Kod, urinishlar, xatolar va vazifalar **ko'rinmaydi**.

### 11.1. Kalendar (GitHub va LeetCode uslubida)

- 53 ustun (hafta) × 7 qator (kun), hafta dushanbadan. Tepada oylar: Yan, Fev, Mar, Apr, May, Iyun, Iyul, Avg, Sen, Okt, Noy, Dek. Chapda Du, Chor, Ju.
- Katak 12 px, oraliq 3 px, burchak 3 px. Bugungi katak hoshiyali.
- Telefonda oxirgi haftalar ko'rinadi, chapga surib bir yil ko'riladi.
- Ustida: "Oxirgi bir yilda 214 ta harakat", faol kunlar, joriy streak, eng uzun streak.
- Katak bosilsa yoki ustiga borilsa: "16-dekabr, chorshanba: 1 masala, 12 kartochka, 1 quiz".
- Ostida "Kam ▢▢▢▢▢ Ko'p" izohi. Har katakda ekran o'qigich uchun matn bor.
- Tayyor kutubxona ishlatilmaydi, oddiy SVG komponent yoziladi.

**Harakatlar soni** = yuborilgan yechimlar (bitta masaladan kuniga eng ko'pi 3 ta) + har 5 ta kartochka uchun 1 + har quiz uchun 2. Xato yechim ham hisob, chunki urinish ham mehnat.

| Daraja | Harakat | Yorug' rejim | Qorong'i rejim |
|---|---|---|---|
| 0 | 0 | `#E9EEF2` | `#1C232B` |
| 1 | 1–2 | `#B7E4C7` | `#12412C` |
| 2 | 3–5 | `#74C69D` | `#1C6B47` |
| 3 | 6–9 | `#2D9C6B` | `#2FA56F` |
| 4 | 10+ | `#14663F` | `#63DBA0` |

### 11.2. Streak

- Kun hisoblanadi, agar 1 ta **yangi** masala yechilgan, yoki 10 ta kartochka takrorlangan, yoki 1 ta quiz tugatilgan bo'lsa.
- Bugun hali hech narsa qilinmagan bo'lsa, streak uzilmagan hisoblanadi va kechagi kungacha sanaladi.
- Kun `Asia/Tashkent` vaqti bo'yicha.

## 12. Guruhlar va ustoz paneli (ixtiyoriy qatlam)

- **Guruh:** nom, til, taklif havolasi va QR (proyektorga katta chiqadi), o'quvchilar ro'yxati, arxivlash. Havolani yopish va yangilash mumkin.
- **Vazifa:** nom, izoh, muddat, ichida qadam, masala yoki kartochka to'plami.
- **Jadval:** qatorda o'quvchi, ustunda vazifa. Belgilar: ✓ muddatida (oldin yechilgani ham), ✓ kech, urinishlar soni, — boshlamagan.
- **Yordam kerak:** bitta masalaga 5 marta urinib yecha olmaganlar va 5 kun faol bo'lmaganlar.
- **O'quvchi sahifasi:** progress, yuborilgan kodlar. Ustoz kodni ochib ishga tushira oladi (6.1 himoyasi bilan).
- Ustoz faqat **o'z guruhidagi** o'quvchining kodini ko'radi. Mustaqil o'rganuvchining kodi hech kimga ko'rinmaydi.

## 13. Ekranlar

Telefonda pastki menyu, 5 ta tugma: **Bugun**, **Masalalar**, **Takrorlash**, **Reyting**, **Profil**. Profil doim o'ng tomonda: kompyuterda sarlavhaning o'ngida, telefonda pastki menyuning oxirida. "Takrorlash" — kartochkalar bilan oraliqli takrorlash bo'limi (8-bo'lim). O'quv yo'li "Bugun" ichidan, quizlar "Bugun"dagi blokdan ochiladi. Ustozda qo'shimcha **Guruhlar** bo'limi.

Interfeys o'zbekcha (lotin), kod va `Easy/Medium/Hard` inglizcha. 360 px dan ishlaydi. Yorug' va qorong'i rejim. Holat faqat rang bilan emas, matn yoki belgi bilan ham ko'rsatiladi.

## 14. Xavfsizlik va chegaralar

- O'quvchi boshqaning kodini ko'ra olmaydi. Ustoz so'rovlarida guruh unikimi, tekshiriladi, aks holda 404.
- `login` va `room:join`: daqiqada 10 urinish. `submissions`: daqiqada 10 ta. Kod hajmi 20 KB gacha.
- `secret` testlar, `solution` fayllari va quiz javoblari ruxsatsiz API orqali chiqmaydi.
- Foydalanuvchi matni sahifaga faqat matn sifatida chiqadi. Kalitlar `.env` da, git'ga tushmaydi.
- Akkauntni o'chirish tugmasi bor, barcha ma'lumotlar o'chadi.

**Birinchi versiyaga kirmaydi:** AI yordamchi, chat va izohlar, to'lov, mobil ilova, boshqa dasturlash tillari, saytdan masala qo'shish, tasodifiy raqib qidirish. Bularni qo'shish taklif qilinmaydi.

## 15. Bosqichlar

Har bosqich tugagach to'xtaladi, natija ko'rsatiladi va tasdiq kutiladi.

### 1-bosqich. Masalalar va profil

Sinab ko'rish, tezkor ro'yxat, brauzer runner, qadam va teglar bilan masalalar ro'yxati, masala sahifasi, maslahatlar, profil va faollik kalendari, `check:content`, 20 ta masala. Deploydan keyin Telegram orqali kirish.

Bu bosqichda `judge` hali yo'q: natija brauzerdan olinadi, yechimlar kodi bilan saqlanadi va 2-bosqichda qayta tekshiriladi. Ball va reyting hali ko'rinmaydi.

Tayyor, agar:
- [ ] Yangi odam guruhsiz va ustozsiz, telefonda 1 daqiqada birinchi masalaga yetsa
- [ ] Masalalar qadam bo'yicha osondan qiyinga chiqsa, ikki teg tanlansa ikkalasi bor masalalar qolsa
- [ ] Cheksiz sikl sahifani qotirmasa va keyingi urinish ishlasa
- [ ] O'quvchi kodi ichidagi `/api/...` so'rovi bloklansa, `secret` testlar API javobida bo'lmasa (testlar bor)
- [ ] 20 ta masala `check:content` dan o'tsa
- [ ] Kalendar yorug' va qorong'i rejimda, telefonda to'g'ri chiqsa va 23:59 dagi ish shu kunga yozilsa

### 2-bosqich. Judge, reyting, oddiy guruh

`judge` servisi, `point_events`, reyting sahifasi, unvonlar, ommaviy profil, havola yoki QR bilan guruhga qo'shilish. Oldingi yechimlar `judge` dan qayta o'tkaziladi. Shundan keyin tizim **bitta guruhga va 3–5 mustaqil o'rganuvchiga** beriladi.

Tayyor, agar:
- [ ] `judge` ichidagi kod tarmoq, fayl va muhit o'zgaruvchisiga yeta olmasa (testlar bor)
- [ ] Bir masala ikki marta yuborilganda ball bir marta tushsa
- [ ] Guruhsiz foydalanuvchi reytingda to'liq qatnashsa
- [ ] `judge` o'chib tursa ham sayt ishlab, yechim navbatda qolsa

### 3-bosqich. O'quv yo'li va kartochkalar

6 qadam × 2 til uchun darslar, 100 ta kartochka, "Bugun" sahifasi, mashq va kunlik quiz.

Tayyor, agar:
- [ ] Noldan boshlagan odam 1-qadamni ustozsiz tugata olsa
- [ ] "Bilmadim" bosilgan kartochka shu kuni qaytsa, "Bildim" keyingi kunlarga surilsa
- [ ] Kunlik quizni bir kunda ikki marta topshirib bo'lmasa

### 4-bosqich. Jonli quiz

Duel va sinf rejimi, har biri 10 savolli 6 ta quiz, xatolardan kartochka.

Tayyor, agar:
- [ ] 10 ta o'yinchili simulyatsiya xatosiz o'tsa
- [ ] Sahifani yangilagan o'yinchi bali bilan qaytsa

### 5-bosqich. Ustoz paneli va Telegram eslatmalari

12-bo'lim to'liq, eslatmalar (kartochkalar, vazifa muddati), har kim o'chirib qo'ya oladi.

Tayyor, agar:
- [ ] Ustoz vazifa berib, jadvalda kim bajarganini ko'rsa
- [ ] Boshqa ustozning guruhi so'ralsa, 404 qaytsa (test bor)

## 16. Joylash

- Sinov uchun Render'ning bepul rejasi yetadi. U 15 daqiqa harakatsizlikdan keyin uxlaydi, bepul PostgreSQL 30 kundan keyin o'chadi (render.com/docs/free).
- **Haqiqiy foydalanuvchilar kirishidan oldin** `web` va baza pullik rejaga o'tadi, kunlik zaxira nusxa yoqiladi.
- `judge` uchun kamida 1 GB xotira tavsiya qilinadi: bitta Python jarayoni sinovda 175 MB oldi, chegara 400 MB.
- Deploy oldidan: `npm test` va `npm run check:content`.

## A ilova. Brauzer runner (sinalgan)

```javascript
// server/runner/js-worker.js
self.onmessage = ({ data }) => {
  const { code, fn, tests } = data;
  let out = "";
  const log = (...args) => {
    if (out.length < 10000)
      out += args.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ") + "\n";
  };
  const userConsole = { log, info: log, warn: log, error: log };

  // Kod har test uchun qaytadan yuklanadi: tashqaridagi o'zgaruvchi keyingi testga o'tib ketmaydi.
  // "start" yuklashdan oldin yuboriladi: cheksiz sikl funksiyadan tashqarida ham bo'lishi mumkin.
  const source = `"use strict";\n${code}\n;return typeof ${fn} === "function" ? ${fn} : null;`;
  tests.forEach((test, i) => {
    out = "";
    self.postMessage({ type: "start", i });
    try {
      const solve = new Function("console", source)(userConsole);
      if (!solve) return self.postMessage({ type: "result", i, noFunction: true, error: fn, out });
      const value = solve(...structuredClone(test.args));
      self.postMessage({ type: "result", i, json: JSON.stringify(value) ?? null, out });
    } catch (e) {
      self.postMessage({ type: "result", i, error: String(e), out });
    }
  });
  self.postMessage({ type: "done" });
};
```

```javascript
// server/runner/py-worker.js
import { loadPyodide } from "/pyodide/314.0.8/pyodide.mjs";

const HARNESS = `
import json, io, sys, traceback

def __run(code, fn, args_json):
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    try:
        ns = {"__name__": "solution"}
        exec(compile(code, "solution.py", "exec"), ns)
        solve = ns.get(fn)
        if not callable(solve):
            return json.dumps({"noFunction": True, "error": fn})
        value = solve(*json.loads(args_json))
        text = None if value is None else json.dumps(value, allow_nan=False)
        return json.dumps({"json": text, "out": buf.getvalue()[:10000]})
    except BaseException as e:
        frames = [x for x in traceback.extract_tb(e.__traceback__) if x.filename == "solution.py"]
        line = frames[-1].lineno if frames else getattr(e, "lineno", None)
        return json.dumps({"error": f"{type(e).__name__}: {e}", "line": line, "out": buf.getvalue()[:10000]})
    finally:
        sys.stdout = old
`;

const ready = loadPyodide({ indexURL: "/pyodide/314.0.8/" }).then((py) => {
  py.runPython(HARNESS);
  self.postMessage({ type: "ready" });
  return py.globals.get("__run");
});

self.onmessage = async ({ data }) => {
  const run = await ready;
  data.tests.forEach((test, i) => {
    self.postMessage({ type: "start", i });
    const result = JSON.parse(run(data.code, data.fn, JSON.stringify(test.args)));
    self.postMessage({ type: "result", i, ...result });
  });
  self.postMessage({ type: "done" });
};
```

```javascript
// client/src/lib/runner.js
export function isSame(a, b) {
  if (typeof a === "number" && typeof b === "number")
    return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  if (Array.isArray(a))
    return Array.isArray(b) && a.length === b.length && a.every((x, i) => isSame(x, b[i]));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && isSame(a[k], b[k]));
  }
  return a === b;
}

export function createRunner(language) {
  let worker;
  let ready;

  const boot = () => {
    if (language === "javascript") {
      worker = new Worker("/runner/js-worker.js");
      ready = Promise.resolve();
      return;
    }
    worker = new Worker("/runner/py-worker.js", { type: "module" });
    const current = worker;
    ready = new Promise((resolve, reject) => {
      current.addEventListener("message", (e) => e.data.type === "ready" && resolve());
      current.addEventListener("error", () => reject(new Error("Python yuklanmadi")));
    });
  };
  boot();

  return {
    ready: () => ready,
    dispose: () => worker.terminate(),
    async run({ code, fn, tests, timeLimitMs }) {
      await ready;
      return new Promise((resolve) => {
        const results = [];
        let timer;
        const finish = (status) => {
          clearTimeout(timer);
          worker.onmessage = null;
          // JavaScript har safar toza worker oladi. Python faqat vaqt tugaganda qayta yuklanadi.
          if (language === "javascript" || status === "time_limit") {
            worker.terminate();
            boot();
          }
          resolve({ status, results });
        };
        worker.onmessage = ({ data }) => {
          clearTimeout(timer);
          if (data.type === "start") timer = setTimeout(() => finish("time_limit"), timeLimitMs);
          if (data.type === "result") {
              const value = data.json == null ? null : JSON.parse(data.json);
            results.push({ ...data, value, passed: !data.error && isSame(value, tests[data.i].expected) });
          }
          if (data.type === "done") {
            if (results.some((r) => r.error)) finish("runtime_error");
            else finish(results.every((r) => r.passed) ? "accepted" : "wrong_answer");
          }
        };
        // Kutilgan javoblar worker'ga yuborilmaydi
        worker.postMessage({ code, fn, tests: tests.map(({ args }) => ({ args })) });
      });
    },
  };
}
```

## B ilova. `judge` (sinalgan)

```javascript
// judge/child-js.mjs
const { code, fn, args } = JSON.parse(await new Response(Deno.stdin.readable).text());
const emit = (o) => Deno.stdout.writeSync(new TextEncoder().encode(JSON.stringify(o) + "\n"));
const quiet = () => {};
const userConsole = { log: quiet, info: quiet, warn: quiet, error: quiet };
const source = `"use strict";\n${code}\n;return typeof ${fn} === "function" ? ${fn} : null;`;
args.forEach((a, i) => {
  emit({ type: "start", i });
  try {
    const solve = new Function("console", source)(userConsole);
    if (!solve) return emit({ type: "result", i, noFunction: true, error: fn });
    emit({ type: "result", i, json: JSON.stringify(solve(...a)) ?? null });
  } catch (e) {
    emit({ type: "result", i, error: String(e).slice(0, 500) });
  }
});
emit({ type: "done" });
```

```javascript
// judge/child-py.mjs
import { loadPyodide } from "./node_modules/pyodide/pyodide.mjs";
const { code, fn, args } = JSON.parse(await new Response(Deno.stdin.readable).text());
const emit = (o) => Deno.stdout.writeSync(new TextEncoder().encode(JSON.stringify(o) + "\n"));
const py = await loadPyodide({ indexURL: import.meta.dirname + "/node_modules/pyodide/", stdout: () => {}, stderr: () => {} });
py.runPython(`
import json
def __run(code, fn, args_json):
    try:
        ns = {"__name__": "solution"}
        exec(compile(code, "solution.py", "exec"), ns)
        solve = ns.get(fn)
        if not callable(solve):
            return json.dumps({"noFunction": True, "error": fn})
        value = solve(*json.loads(args_json))
        return json.dumps({"json": None if value is None else json.dumps(value, allow_nan=False)})
    except BaseException as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}"[:500]})
`);
const run = py.globals.get("__run");
args.forEach((a, i) => {
  emit({ type: "start", i });
  emit({ type: "result", i, ...JSON.parse(run(code, fn, JSON.stringify(a))) });
});
emit({ type: "done" });
```

```javascript
// judge/judge.mjs
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = import.meta.dirname;
const DENO = process.env.DENO_BIN;
// Linux uchun. DENO_BIN — deno dasturining o'ziga yo'l (node_modules/@deno/.../deno)
export function runJob({ language, code, fn, args, timeLimitMs = 2000, memoryLimitMb = 400 }) {
  return new Promise((resolve) => {
    const file = path.join(HERE, language === "python" ? "child-py.mjs" : "child-js.mjs");
    const flags = ["run", "--quiet", "--no-prompt", "--no-remote", "--no-config", "--no-lock", "--v8-flags=--max-old-space-size=128"];
    if (language === "python") flags.push("--allow-read=" + path.join(HERE, "node_modules/pyodide"));
    const child = spawn(DENO, [...flags, file], { env: { NO_COLOR: "1", DENO_NO_UPDATE_CHECK: "1", HOME: "/tmp" }, stdio: ["pipe", "pipe", "pipe"] });
    const results = []; let buf = ""; let size = 0; let timer; let status = "crashed"; let err = ""; let started = false;
    const stop = (s) => { status = s; child.kill("SIGKILL"); };
    const arm = (ms, s) => { clearTimeout(timer); timer = setTimeout(() => stop(s), ms); };
    arm(20000, "crashed");
    const watch = setInterval(() => {
      try {
        const pages = Number(fs.readFileSync(`/proc/${child.pid}/statm`, "utf8").split(" ")[1]);
        const mb = (pages * 4096) / 1048576;
        if (mb > memoryLimitMb) stop("memory_limit");
      } catch {}
    }, 50);
    child.stderr.on("data", (d) => { if (err.length < 2000) err += d; });
    child.stdout.on("data", (d) => {
      size += d.length; if (size > 1_000_000) return stop("output_limit");
      buf += d; const lines = buf.split("\n"); buf = lines.pop();
      for (const line of lines) {
        let m; try { m = JSON.parse(line); } catch { continue; }
        if (m.type === "start") { started = true; arm(timeLimitMs, "time_limit"); }
        if (m.type === "result") { clearTimeout(timer); results.push(m); }
        if (m.type === "done") { clearTimeout(timer); status = "finished"; child.kill("SIGKILL"); }
      }
    });
    child.stdin.on("error", () => {});
    child.on("close", () => {
      clearTimeout(timer);
      clearInterval(watch);
      // Kod ishlay boshlagach yiqilsa, ayb koddan. Boshlanmasdan yiqilsa ("crashed"), ish navbatga qaytariladi.
      if (status === "crashed" && started) status = /out of memory/i.test(err) ? "memory_limit" : "runtime_error";
      resolve({ status, results, err: err.slice(0, 300) });
    });
    child.stdin.end(JSON.stringify({ code, fn, args }));
  });
}
```

## C ilova. Baza va API

| Jadval | Maydonlar |
|---|---|
| `users` | `id, name, username (unique), password_hash (null bo'lishi mumkin), telegram_id (unique, null), role, language, start_step, hidden_from_rating, token_version, created_at` |
| `groups` | `id, teacher_id, name, language, join_code (unique), is_open, archived_at, created_at` |
| `group_members` | `group_id, user_id, joined_at` |
| `submissions` | `id, user_id, problem_slug, language, code, browser_status, status, judged_at, created_at` |
| `solution_views` | `user_id, problem_slug, viewed_at` |
| `point_events` | `id, user_id, group_id (null — umumiy), source, ref, points, created_at, voided_at` |
| `lesson_progress` | `user_id, step, language, lesson_done_at, test_score, test_passed_at` |
| `card_states` | `user_id, card_id, due, fsrs (jsonb), updated_at` |
| `card_reviews` | `id, user_id, card_id, rating, reviewed_at` |
| `quiz_sessions` | `id, quiz_slug, mode, host_id, group_id, quiz_date, started_at, finished_at` |
| `quiz_results` | `id, session_id, user_id, score, correct_count, place, finished_at` |
| `quiz_answers` | `session_id, user_id, question_id, choice, is_correct, ms` |
| `assignments` | `id, group_id, title, note, due_at, created_at` |
| `assignment_items` | `id, assignment_id, kind (step, problem, deck), ref, position` |

Vaqtlar `timestamptz`. Indekslar: `submissions (user_id, problem_slug)`, `submissions (user_id, created_at)`, `point_events (created_at)`, `card_states (user_id, due)`. `status` qiymatlari: `pending, accepted, wrong_answer, runtime_error, time_limit, memory_limit`.

| Yo'l | Vazifasi |
|---|---|
| `POST /api/auth/register`, `/login`, `/logout`, `/password`; `GET /api/auth/me`, `/telegram`, `/telegram/callback` | Kirish |
| `GET /api/steps`, `GET /api/lessons/:step` | O'quv yo'li |
| `GET /api/problems?teg=&qadam=&qiyinlik=&holat=`, `GET /api/problems/:slug`, `/:slug/solution` | Masalalar |
| `POST /api/submissions`, `GET /api/submissions/:id` | Yuborish va natijasi |
| `GET /api/today` | Bugungi reja |
| `GET /api/cards/today`, `POST /api/cards/:id/review` | Kartochkalar |
| `GET /api/quiz/daily`, `POST /api/quiz/daily/answer` | Kunlik quiz |
| `GET /api/rating?davr=&guruh=&sahifa=` | Reyting |
| `GET /api/users/:username`, `/:username/activity` | Profil va kalendar |
| `POST /api/groups/join`; `/api/teacher/...` | Guruh va ustoz paneli |

## D ilova. Sinalgan so'rovlar

```sql
-- Bir ish uchun ball bir marta
create unique index point_events_once on point_events (user_id, source, ref) where voided_at is null;
```

```sql
-- Hafta boshi (Toshkent)
select date_trunc('week', $1::timestamptz at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent' as week_start
```

```sql
-- Reyting
-- $1: davr boshi (timestamptz, umumiy uchun null), $2: guruh id (hamma uchun null)
with totals as (
  select u.id, u.name, coalesce(sum(p.points), 0)::int as points
  from users u
  left join point_events p
    on p.user_id = u.id
   and p.voided_at is null
   and ($1::timestamptz is null or p.created_at >= $1)
   and (p.group_id is null or p.group_id = $2)
  where not u.hidden_from_rating
    and ($2::int is null or exists (
      select 1 from group_members m where m.group_id = $2 and m.user_id = u.id))
  group by u.id
)
select id, name, points, rank() over (order by points desc)::int as place
from totals
where points > 0
order by place, name
```

```sql
-- Faollik kalendari
-- $1: foydalanuvchi id, $2: boshlanish sanasi (Toshkent vaqti bilan)
with tries as (
  select (created_at at time zone 'Asia/Tashkent')::date as day, problem_slug, count(*) as n
  from submissions where user_id = $1 group by 1, 2
), solved as (
  select (min(created_at) at time zone 'Asia/Tashkent')::date as day, problem_slug
  from submissions where user_id = $1 and status = 'accepted' group by problem_slug
), parts as (
  select day, sum(least(n, 3))::int as tries, 0 as solved, 0 as cards, 0 as quizzes from tries group by day
  union all
  select day, 0, count(*)::int, 0, 0 from solved group by day
  union all
  select (reviewed_at at time zone 'Asia/Tashkent')::date, 0, 0, count(*)::int, 0
  from card_reviews where user_id = $1 group by 1
  union all
  select (finished_at at time zone 'Asia/Tashkent')::date, 0, 0, 0, count(*)::int
  from quiz_results where user_id = $1 group by 1
)
select day::text, sum(solved)::int as solved, sum(cards)::int as cards, sum(quizzes)::int as quizzes,
       (sum(tries) + sum(cards) / 5 + sum(quizzes) * 2)::int as actions
from parts where day >= $2::date
group by day order by day
```
