# Deepcode

Python va JavaScript'ni o'zbek tilida o'rganish tizimi. Texnik topshiriq: [SPEC.md](SPEC.md).

Yangi kompyuterda boshlash: [docs/YANGI-KOMPYUTER.md](docs/YANGI-KOMPYUTER.md).

## Ishga tushirish (ishlab chiqish)

1. `npm install`
2. PostgreSQL oching, `.env.example` ni `.env` ga nusxalang va `DATABASE_URL` ni to'g'rilang.
3. `npm run migrate`
4. `cd judge && npm install` (judge alohida paket, workspace'ga kirmaydi), so'ng `.env` da `JUDGE_URL` va `JUDGE_TOKEN` ni to'ldiring
5. Alohida terminalda judge: `cd judge && JUDGE_TOKEN=<kalit> npm start` (`:4000`)
6. `npm run dev` — server `:3000`, klient `http://localhost:5173`

`JUDGE_URL` bo'sh bo'lsa yechimlar `pending` turadi. judge o'chib qolsa ham sayt ishlaydi, yechimlar navbatda qoladi va judge qaytgach tekshiriladi (shu jumladan 1-bosqichdagi eski yechimlar).

Ustoz huquqini admin beradi: `POST /api/admin/users/:login/role {"role":"teacher"}`. Ustoz `/guruhlar` sahifasida guruh ochadi, o'quvchilar `/g/<KOD>` havolasi bilan qo'shiladi.

**Telegram orqali kirish.** [@BotFather](https://t.me/BotFather) da `/newbot` bilan bot yarating, tokenni va bot nomini `.env` ga yozing (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`) va serverni qayta ishga tushiring. Bo'sh qoldirilsa, tugma ko'rinmaydi. Bot bitta server nusxasida ishlashi kerak.

Boshqa buyruqlar: `npm test`, `cd judge && npm test`, `npm run check:content`, `npm run build`, `npm run create-admin -- login parol`.

## Holat

1–3-bosqichlar: masalalar, profil, kalendar, `judge`, ball, reyting, unvonlar, ommaviy profil, guruhga qo'shilish, o'quv yo'li, darslar, takrorlash (FSRS), kunlik quiz, qadam testlari, "Bugun". 1–4-bosqichlar: jonli quiz (duel va sinf rejimi, Socket.IO). Ustoz paneli (guruh, vazifa, jadval, yordam kerak) va Telegram eslatmalari (5-bosqich). Birinchi ustozni admin tayinlaydi: `POST /api/admin/users/:login/role {"role":"teacher"}`.


## Deploy (Render)

1. Loyihani GitHub'ga joylang (Render Git'dan deploy qiladi).
2. Render'da **New → Blueprint** ni tanlab, shu repozitoriyni ulang: `render.yaml` uchta resursni yaratadi (`deepcode-web`, `deepcode-judge`, `deepcode-db`).
3. Birinchi admin: avval saytda ro'yxatdan o'ting (yoki Telegram orqali kiring), so'ng `deepcode-web` ga `ADMIN_LOGINS=<loginingiz>` muhit o'zgaruvchisini qo'shing. Server ishga tushganda shu akkaunt admin bo'ladi.
4. Birinchi deploydan keyin `deepcode-web` ga `JUDGE_URL` (judge manzili), `TELEGRAM_BOT_TOKEN` va `TELEGRAM_BOT_USERNAME` ni kiriting.
4. Deploy oldidan: `npm test` va `npm run check:content`. Haqiqiy foydalanuvchilardan oldin web va bazani pullik rejaga o'tkazing, kunlik zaxira nusxani yoqing, judge uchun kamida 1 GB xotira tanlang. Jonli quiz xonalari server xotirasida turadi: dars paytida deploy qilmang.
