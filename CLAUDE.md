# Deepcode — loyiha qoidalari

Asosiy hujjat: `SPEC.md`. 1–5-bosqich bajarilgan; yangi katta yo'nalishdan oldin foydalanuvchi bilan kelishiladi. Yangi kompyuterda ishga tushirish: `docs/YANGI-KOMPYUTER.md`.

- Monorepo: `client` (React+Vite+Tailwind), `server` (Express+pg), `content` (masalalar), `scripts`.
- Loyiha nomi faqat `client/src/config.js` da.
- Chiqarilgan `slug` va `id` o'zgartirilmaydi.
- `secret` testlar, `solution` fayllari va quiz javoblari brauzerga chiqmaydi (`server/src/services/content.js`).
- Yangi kutubxona qo'shishdan oldin sabab aytiladi va ruxsat so'raladi.
- Tekshiruv: `npm test` va `npm run check:content`.
- `judge/` alohida paket (npm workspace'ga kirmaydi), uning muhitida baza manzili va maxfiy kalitlar bo'lmaydi. Testi: `cd judge && npm test`.

## Holat (davom ettirish uchun)
- 1–5-bosqich bajarilgan, sinalgan va deploy qilingan. Qolgan: QR'ni telefon kamerasida skanerlab ko'rish, Render pullik reja va zaxira nusxa (foydalanuvchi: "hozir emas"), Telegram tokenini BotFather'da yangilash.
- Dizayn: Inter + JetBrains Mono, ranglar tizimi `client/src/index.css`, ikonlar `components/Icons.jsx`. Bo'lim nomi "Kartochkalar" emas, **Takrorlash** (`/takrorlash`). Profil doim o'ngda.
- 3-bosqich: o'quv yo'li (`/yol`), darslar (ishga tushiriladigan kod, `/dars/:qadam?til=`), takrorlash (ts-fsrs; "Bilmadim" 10 daqiqadan keyin shu kuni qaytadi), kunlik quiz, mashq, qadam testi (70%), "Bugun"; `check:content` kontentni haqiqatan ishga tushirib tekshiradi.
- Kunlik quiz savollari hamma uchun bir xil (spetsifikatsiya), shuning uchun Python o'quvchiga JavaScript savol tushishi mumkin; savolda til belgisi ko'rsatiladi.
- Mahalliy muhit: PostgreSQL `tools/local-db` (`npm install`, `npm start`), judge: `cd judge; $env:JUDGE_TOKEN="local-judge-token"; npm start`. `.env` dagi `APP_ORIGIN` Vite porti bilan bir xil bo'lishi shart (CSP).
- 4-bosqich: jonli quiz. Xonalar **server xotirasida** turadi (`server/src/services/liveRoom.js`, `liveRegistry.js`, `sockets/live.js`): dars paytida deploy qilinmaydi. 10 ta jonli quiz (`content/quizzes/jonli-*.json`, har biri 10 savol). Duel: 2–4 kishi, ball yo'q, g'alaba soni profilda. Sinf: ustoz ochadi, ball faqat guruh reytingiga (qatnashish 5, 1–3-o'rin 15/10/5, kamida 4 o'yinchi bilan). Sinov: `server/test/live.test.js` (10 o'yinchili simulyatsiya; `LIVE_REVEAL_PAUSE_MS`, `LIVE_HOST_AWAY_MS` bilan tezlashtiriladi).
- Loyiha nomi **Deepcode** (`client/src/config.js`). Kalendar: oy bloklari (`client/src/lib/calendar.js`, testlanadi), 365 kun, kelajak kunlar yo'q. Profil rasmi (`users.avatar`, klientda 256 px ga kichraytiriladi, serverda magic-byte tekshiruvi) va bio. Telegram: bot orqali kirish (`services/telegram.js`, `routes/telegram.js`, soxta Telegram bilan test).
- 5-bosqich: ustoz paneli (`server/src/routes/teacher.js`, `services/assignments.js`; sahifalar `client/src/pages/teacher/`). Ustoz faqat **o'z guruhini** ko'radi, begona guruh va mustaqil o'rganuvchi uchun 404. Vazifa: masala / qadam / kartochka to'plami; muddatida (oldin bajarilgani ham) 15 ball faqat guruh reytingiga. Eslatmalar (`services/reminders.js`): kartochkalar kuniga bir marta 10:00–20:00 (Toshkent, `REMINDER_HOUR`), vazifa muddatidan 24 soat oldin; `users.notify` bilan o'chiriladi. Sinov: `server/test/teacher.test.js`.
- QR kod: `client/src/components/QrCode.jsx` (`qrcode-generator`, oddiy SVG, doim qora-oq). Guruh havolasi (kichik va proyektor) va jonli quiz xonasida ishlatiladi.
- **Deploy qilingan** (Render, `otabek.log@gmail.com` workspace'i, bepul reja, Blueprint `deepcode`, GitHub `otabeck-tursunov/deepcode` public, `main` ga push avtomatik deploy qiladi): web https://deepcode-web.onrender.com, judge https://deepcode-judge.onrender.com, baza `deepcode-db`. Productionda Python va JS yechimlari judge orqali `accepted` bo'ldi. Telegram bot productionda ishlaydi (long polling): **mahalliy serverni bir vaqtda ishga tushirmang** (bitta bot — bitta getUpdates, aks holda 409). Bepul reja cheklovlari: baza 30 kundan keyin o'chadi, sayt uxlaydi, judge uchun `JUDGE_BOOT_MS=120000`. Haqiqiy foydalanuvchilardan oldin pullik rejaga o'tish va zaxira nusxa (SPEC 16). Birinchi admin tayinlangan: `otabek.tursunov` (Render'da `ADMIN_LOGINS=otabek.tursunov`, server ishga tushganda `services/bootstrap.js` admin qiladi). Render faqat `otabek.log` akkauntida; `otabecktursunov` akkauntiga tegilmaydi. Public repozitoriyda `content/problems/*/solution.*` va `secret` testlar ochiq ko'rinadi (foydalanuvchi shuni tanladi).
- Masalalar: jami **122 ta**. Yangilarini qo'shish: `python scripts/add-problems.py <fayl.py>` (kutilgan javoblar Python yechimidan hisoblanadi, JavaScript yechimini `npm run check:content` tekshiradi). Mavjud `slug`/`id` o'zgartirilmaydi.
- Admin sahifasi (`/admin`, faqat admin): umumiy ko'rsatkichlar, foydalanuvchilarni qidirish va boshqarish (rol, reytingdan yashirish, ism, rasm/bio tozalash, vaqtincha parol), o'xshash kod. Oxirgi adminning roli o'zgartirilmaydi (`server/src/routes/admin.js`, `client/src/pages/admin/`, test `server/test/admin.test.js`). **Mahalliy serverni Telegram'siz ishga tushiring** (bot tokeni `.env` da; tokenli server productiondagi bilan to'qnashadi): `grep -v '^TELEGRAM_' .env > tmp.env; node --env-file=tmp.env server/src/index.js`.
- O'quv yo'li endi **10 qadam**: asoslar, shart, sikl, matn, royxat, lugat, **funksiya, matritsa, toplam, rekursiya**. Jami 122 masala, 20 dars, 164 kartochka, 220 savol. Yangi qadam qo'shish: `content/steps.json` + `tags.json` (qadam bilan bir xil nomli teg), `lessons/<qadam>.<til>.md` (300–500 so'z, 2–3 kod), `cards/<qadam>.json`, `quizzes/test-<qadam>-<til>.json`, masalalar; hammasini `npm run check:content` tekshiradi.
- `io: true` (hozir faqat Asoslar, 10 masala): funksiyadan tashqari `input()`/`print()` usuli ham qabul qilinadi (JavaScript'da `input()` ni tizim beradi). Argumentlar faqat son, har biri alohida qator. Mantiq: `judge/child-*.mjs`, `server/runner/*-worker.js`, `matchOutput` (`compare.js` va `runner.js`). Boshqa qadamlarga qo'shilmaydi (foydalanuvchi qarori).
- Yangi yil bezagi (`client/src/lib/season.js`, `components/NewYear.jsx`): har yili 15-dekabr – 15-yanvar (Toshkent) oralig'ida o'zi chiqadi va yo'qoladi. Kod, dars va quiz sahifalarida qor yog'maydi. Test: `server/test/season.test.js`.

## Foydalanuvchi bilan ishlash
- Javoblar o'zbek tilida va qisqa.
- Foydalanuvchi "avval maslahatlashamiz" desa, avval variantlar muhokama qilinadi.
- O'quvchiga ortiqcha yon bosilmaydi: soddalashtirish faqat haqiqatan kerak joyda.
