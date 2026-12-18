`uzun[i]` — `i`-element bilan tugaydigan eng uzun o'suvchi ketma-ketlik uzunligi (boshida 1).

---

Har `i` uchun oldingi `j < i` larni ko'ring: `sonlar[j] < sonlar[i]` bo'lsa, `uzun[i] = max(uzun[i], uzun[j] + 1)`.

---

Dinamik dasturlash: har element bilan tugaydigan eng uzun ketma-ketlikni oldingilariga qarab topamiz. Javob — ularning eng kattasi.
