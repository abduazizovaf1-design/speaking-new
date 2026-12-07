# Speaking Do'st

Ingliz tilida gaplashadigan AI do'st (Mia va Leo). Ovozli qo'ng'iroq, hissiyotli yuzlar, stikerlar, xatolarni tuzatish.

- `frontend/` Nuxt 3 (Vercel'ga qo'yiladi)
- `backend/` FastAPI (bepul serverga, masalan Render'ga qo'yiladi)
- `render.yaml` Render uchun tayyor sozlama

Frontend AI kalitini ko'rmaydi. Kalit faqat backend'da turadi.

## 1. Kompyuterda sinab ko'rish

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # ichiga AI kalitini yozing
export $(grep -v '^#' .env | xargs)   # Windows'da: kalitlarni qo'lda o'rnating
uvicorn main:app --reload --port 8000
```

Frontend (yangi terminalda):

```bash
cd frontend
npm install
cp .env.example .env             # NUXT_PUBLIC_API_BASE=http://localhost:8000
npm run dev
```

Brauzerda `http://localhost:3000` ni oching (Chrome tavsiya etiladi).

## 2. AI kaliti

Backend ikki xil AI bilan ishlaydi. Bittasini tanlang.

**A) Anthropic (Claude).** Kalitni console.anthropic.com dan oling (pullik). Muhit o'zgaruvchilari:
`LLM_PROVIDER=anthropic`, `ANTHROPIC_API_KEY=...`, `ANTHROPIC_MODEL=claude-haiku-5-5`

**B) Bepul variant (Groq yoki Google Gemini).** Kalitni ularning saytidan bepul oling. Muhit o'zgaruvchilari:
`LLM_PROVIDER=openai`, `LLM_API_KEY=...`, `LLM_BASE_URL=...`, `LLM_MODEL=...`
Groq uchun `LLM_BASE_URL=https://api.groq.com/openai/v1`. Gemini uchun
`https://generativelanguage.googleapis.com/v1beta/openai`. Model nomlari va bepul limitlar vaqt o'tishi bilan
o'zgaradi, shuning uchun provayderning hozirgi ro'yxatidan tekshirib oling.

## 3. Backend'ni bepul serverga qo'yish (Render)

1. Loyihani GitHub'ga yuklang (`frontend` va `backend` papkalari birga, ildizda `render.yaml`).
2. render.com ga kiring, **New > Blueprint** ni tanlang va shu repozitoriyani ulang. `render.yaml` hammasini o'zi to'ldiradi.
   (Qo'lda qilsangiz: **New > Web Service**, Root Directory `backend`, Build `pip install -r requirements.txt`,
   Start `uvicorn main:app --host 0.0.0.0 --port $PORT`, Plan Free.)
3. **Environment** bo'limida `ANTHROPIC_API_KEY` (yoki B variantdagi o'zgaruvchilar) ni kiriting.
4. Deploy tugagach manzilni nusxalang, masalan `https://speaking-dost-api.onrender.com`.
   `.../health` manzilini ochsangiz `{"status":"ok"}` chiqishi kerak.
5. Vercel manzilingiz chiqqandan keyin qaytib, `ALLOWED_ORIGINS` ga uni yozing
   (masalan `https://speaking-dost.vercel.app`) va servisni qayta ishga tushiring.

Eslatma: Render'ning bepul servisi odatda bir muddat ishlatilmasa uxlaydi va birinchi so'rovga javob berishi
bir daqiqagacha cho'zilishi mumkin. Ilova ochilganda serverni uyg'otib qo'yadi va kerak bo'lsa "Waking up the
server" deb ko'rsatadi. Bepul reja shartlari o'zgarishi mumkin, Render saytidan tekshiring.

## 4. Frontend'ni Vercel'ga qo'yish

1. vercel.com da **Add New > Project** ni tanlab, shu GitHub repozitoriyani ulang.
2. **Root Directory** ni `frontend` qiling. Framework avtomatik Nuxt deb aniqlanadi.
3. **Environment Variables** ga qo'shing: `NUXT_PUBLIC_API_BASE` = Render manzilingiz (oxirida `/` bo'lmasin).
4. **Deploy** ni bosing. Tugagach chiqqan manzilni 3-bo'limdagi `ALLOWED_ORIGINS` ga yozishni unutmang.

`NUXT_PUBLIC_API_BASE` ni o'zgartirsangiz, Vercel'da qayta deploy qiling (qiymat build vaqtida kiradi).

## Bilib qo'ying

- **Mikrofon** brauzerning o'z nutq aniqlashidan foydalanadi: Chrome, Edge va Safari'da ishlaydi, Firefox'da
  ishlamaydi (u yerda yozib yuborish ishlaydi). Uzbek tilida aniqlash brauzerga bog'liq. Sayt HTTPS'da bo'lishi
  shart (Vercel o'zi beradi).
- **Ovozlar** qurilmadagi tayyor ovozlardan olinadi, shuning uchun Mia va Leo'ning ovozi qurilmaga qarab farq qiladi.
  Sozlamalardan ovozni qo'lda tanlash mumkin.
- **Himoya.** Backend bir IP'dan daqiqasiga 30 ta so'rovga ruxsat beradi (`RATE_LIMIT_PER_MIN`), va faqat
  `ALLOWED_ORIGINS` dagi saytlardan so'rov qabul qiladi. Bu AI hisobingizni begona odamlardan saqlashga yordam beradi,
  lekin to'liq himoya emas. Saytni ommaga ochsangiz, kirish (login) qo'shishni o'ylab ko'ring.
- Suhbat tarixi faqat foydalanuvchining o'z brauzerida saqlanadi.
