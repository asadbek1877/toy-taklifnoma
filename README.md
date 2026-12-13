# To'y taklifnomasi — Frontend

Online svadebnoe priglashenie: sof HTML + CSS + vanilla JS (freymvorksiz).
Backend bilan RSVP-forma orqali bog'lanadi (Telegram-bot xabar beradi).

## Struktura

```
frontend/
├── index.html      — sahifa razmetkasi
├── style.css       — oq-tilla dizayn, skandinav minimalizm
├── i18n.js         — matnlar 3 tilda (uz / ru / ja)
├── script.js       — butun logika
├── README.md
└── assets/
    ├── couple-photo.jpg   ← QO'YING (juftlik fotosi)
    └── music.mp3          ← QO'YING (fon musiqasi)
```

## Sozlamalar (`script.js` boshida)

```js
const BACKEND_URL = "https://toy-taklifnoma.onrender.com";
const WEDDING_DATE = new Date("2026-11-15T14:00:00+05:00");
const MAP_QUERY   = "Tashkent";   // Google Maps qidiruv so'zi
```

Ismlar (`Aziz` / `Malika`) va matnlar — `i18n.js` va `index.html` ichida.
Manzil, sana, dastur vaqtlari ham `i18n.js` da.

## Lokal ishga tushirish

Statik sayt bo'lgani uchun oddiy server yetarli (fetch/CORS to'g'ri ishlashi uchun
`file://` emas, `http://` orqali oching):

```bash
# variant 1 — Python
python -m http.server 5173

# variant 2 — Node (npx)
npx serve -l 5173
```

So'ng brauzerda: http://localhost:5173

## Vercel'ga deploy

1. Bu papkani alohida GitHub-repozitoriyga push qiling.
2. Vercel → New Project → repozitoriyni tanlang.
3. Framework Preset: **Other** (build kerak emas, statik).
   - Build Command: bo'sh
   - Output Directory: `./` (yoki bo'sh)
4. Deploy.

## MUHIM: deploydan keyin

Backend'da (Render) `ALLOWED_ORIGIN` ni Vercel domeningizga o'zgartiring, masalan:

```
ALLOWED_ORIGIN=https://toy-taklifnoma.vercel.app
```

Aks holda CORS RSVP-so'rovni bloklaydi.

## Xususiyatlar

- Konvert-intro (3D ochilish + qog'oz shitirlashi Web Audio orqali)
- 3 til: uz / ru / ja (tanlov `localStorage` da saqlanadi)
- Countdown-taymer
- Dastur / Manzil (Google Maps) / Dress-code / RSVP / Footer
- particles.js + three.js fon animatsiyalari
  (kuchsiz qurilma yoki `prefers-reduced-motion` da avtomatik **lite-mode**)
- Scroll-reveal (IntersectionObserver)
- Fon musiqasi tugmasi
