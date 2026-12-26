# Yangi kompyuterda davom etish

Sayt Render'da ishlab turadi, kompyuter almashishi unga ta'sir qilmaydi.

## 1. O'rnatiladigan dasturlar
- [Git](https://git-scm.com/download/win)
- [Node.js](https://nodejs.org) (eski kompyuterda 26-versiya ishlatilgan)
- [Python 3](https://python.org) (faqat masala generatori uchun)
- Claude Code

## 2. Loyihani olish
```powershell
git clone https://github.com/otabeck-tursunov/deepcode.git
```
```powershell
cd deepcode
```
```powershell
npm install
```
```powershell
npm install --prefix judge
```
```powershell
npm install --prefix tools/local-db
```

## 3. `.env`
`.env` GitHub'ga qo'yilmaydi (repozitoriy ochiq). Namunadan nusxa oling:
```powershell
Copy-Item .env.example .env
```
Ichida o'zgartiring:
- `JWT_SECRET`: istalgan uzun tasodifiy satr (faqat mahalliy uchun; productiondagisi Render'da).
- `JUDGE_TOKEN`: `local-judge-token`.
- `TELEGRAM_BOT_TOKEN`: **bo'sh qoldiring**. Production boti Render'da ishlaydi; mahalliy server ham shu token bilan ishlasa, ikkalasi to'qnashadi. Sinov kerak bo'lsa, BotFather'da alohida test bot oching.

## 4. Ishga tushirish (uchta terminal)
Baza:
```powershell
npm start --prefix tools/local-db
```
Judge (yechimlarni serverda tekshiradi):
```powershell
$env:JUDGE_TOKEN="local-judge-token"; npm start --prefix judge
```
Sayt:
```powershell
npm run migrate; npm run dev
```
Sayt: http://localhost:5173

Birinchi admin: saytda ro'yxatdan o'ting, `.env` ga `ADMIN_LOGINS=<login>` yozing va serverni qayta ishga tushiring.

## 5. Tekshiruv
Testlar uchun baza ishlab turishi va `npm run migrate` bir marta bajarilgan bo'lishi kerak:
```powershell
$env:DATABASE_URL="postgres://postgres:postgres@localhost:5432/yechim"; npm test
```
```powershell
npm run check:content
```

## 6. Akkauntlar
- **GitHub**: `otabeck-tursunov`. Yangi kompyuterda birinchi `git push` kirishni so'raydi.
- **Render**: `otabek.log` akkaunti. Maxfiy sozlamalar (`TELEGRAM_BOT_TOKEN`, `JWT_SECRET`, `JUDGE_TOKEN`, `ADMIN_LOGINS`) o'sha yerda saqlanadi.
- `main` ga `git push` saytni avtomatik yangilaydi.

## 7. Claude bilan davom etish
Loyiha papkasini oching: `CLAUDE.md` holat va qoidalarni beradi. Eski suhbatlar va Claude xotirasi yangi kompyuterga o'tmaydi.

## Unutmang
- Bepul Render bazasi yaratilgandan 30 kun o'tib o'chadi.
- Telegram tokeni suhbatda ochiq yozilgan: BotFather'da `/revoke` qilib, Render'da yangilang.
