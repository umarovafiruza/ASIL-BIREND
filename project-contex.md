# Project Context — Erkaklar oyoq kiyimi onlayn do'koni

> Bu fayl loyiha haqidagi **butun umumiy kontekst**: nima qurilmoqda, kim uchun, qanday sahifalar va ma'lumotlar bor, qaysi texnologiyalar bilan. Dizayn qoidalari `dizayn-context.md` faylida, bosqichma-bosqich reja `V1Plan.md` faylida.

**Holat:** g'oya bosqichi. Hozircha hech narsa yasalmagan.

---

## 1. Loyiha haqida

- **Nima:** erkaklar oyoq kiyimi sotadigan onlayn do'kon veb-sayti.
- **Brend nomi:** **ASIL BRENT**.
- **Maqsadli auditoriya:** erkaklar, asosan yoshlar va o'rta yoshlar, telefondan xarid qiluvchilar.
- **Sayt tili:** o'zbek (lotin). Keyinchalik rus tili qo'shilishi mumkin (hozircha reja emas).
- **Valyuta:** so'm (taxminiy, tasdiqlanadi).
- **Asosiy maqsad:** foydalanuvchi poyabzalni tez topsin, rasmda yaxshi ko'rsin, o'lchamini tanlasin va qiyinchiliksiz buyurtma bersin.
- **Dizayn yo'nalishi:** bir tomondan minimal, ikkinchi tomondan kuchli va esda qoladigan (batafsil: `dizayn-context.md`).
- **Birinchi referens:** Nike "Air Jordan 1 Low" mahsulot sahifasi.

## 2. Loyiha egasi va ish uslubi

- **Ega:** Bekzod. Veb-sayt yasashni endi o'rganmoqda.
- Shuning uchun:
  - Kod **sodda va tushunarli** bo'lsin, kerakli joyda qisqa izohlar.
  - Murakkab texnologiyalar (framework, murakkab build tizimi) hozircha **ishlatilmaydi**.
  - Har bir bosqich ishlaydigan, ko'rish mumkin bo'lgan natija bilan tugaydi.
  - Yangi tushunchalar bo'lsa, qisqa tushuntirish beriladi.
- Qurilish vositasi: **Antigravity** (AI agent). Agent bir vaqtda bitta bosqichda ishlaydi.

## 3. Hal qilinmagan savollar (ochiq)

Bularga javob topilgach, shu bo'lim yangilanadi.

1. Bu haqiqiy do'kon uchunmi (haqiqiy buyurtma va to'lov) yoki o'rganish/portfolio loyihasimi?
2. Brend nomi va logotip.
3. To'lov usullari (naqd, karta, Click/Payme va h.k.) kerakmi, yoki buyurtma qabul qilib, telefon orqali tasdiqlash yetarlimi?
4. Yetkazib berish: qaysi hududlar, narxi, bepul yetkazish chegarasi.
5. Mahsulotlar soni va qaysi brendlar (boshlang'ich katalog hajmi).
6. Rasmlar manbai (o'zi suratga oladimi yoki yetkazib beruvchidan).
7. Backend uchun qaysi yo'l tanlanadi (4-bosqichdagi taklifga qarang).

## 4. Foydalanuvchi qismi (User) — sahifalar

| № | Sahifa | Vazifasi |
|---|---|---|
| 1 | **Bosh sahifa** | Hero, yangi kelganlar, toifalar, mashhur mahsulotlar, qisqa ishonch bloki, footer |
| 2 | **Katalog** | Mahsulotlar ro'yxati; filtr (toifa, o'lcham, rang, narx, brend) va saralash |
| 3 | **Mahsulot sahifasi** | Galereya, nom, narx, rang va o'lcham tanlash, savatga/sevimliga qo'shish, tavsif |
| 4 | **Qidiruv natijalari** | Qidiruv so'rovi bo'yicha mahsulotlar |
| 5 | **Savat** | Tanlangan mahsulotlar, soni, jami summa |
| 6 | **Buyurtma berish (Checkout)** | Ism, telefon, manzil, yetkazib berish va to'lov usuli, buyurtmani tasdiqlash |
| 7 | **Buyurtma tasdiqlandi** | Buyurtma raqami va qisqa xulosa |
| 8 | **Sevimlilar** | Saqlangan mahsulotlar |
| 9 | **Kirish / Ro'yxatdan o'tish** | Hisob yaratish va kirish |
| 10 | **Profil** | Shaxsiy ma'lumotlar, manzillar |
| 11 | **Mening buyurtmalarim** | Buyurtmalar tarixi va holati |
| 12 | **O'lchamlar jadvali** | UK/EU/sm bo'yicha moslik (modal yoki alohida sahifa) |
| 13 | **Statik sahifalar** | Biz haqimizda, Aloqa, Yetkazib berish va to'lov, Qaytarish shartlari |
| 14 | **404** | Topilmadi sahifasi |

## 5. Admin qismi — sahifalar

Admin paneli faqat do'kon egasi uchun. Oddiy foydalanuvchilar kira olmaydi.

| № | Sahifa | Vazifasi |
|---|---|---|
| 1 | **Admin kirish** | Alohida login |
| 2 | **Dashboard** | Bugungi buyurtmalar, jami savdo, yangi buyurtmalar soni, omborda kam qolgan mahsulotlar |
| 3 | **Mahsulotlar ro'yxati** | Qidirish, filtr, tahrirlash, o'chirish, faol/nofaol qilish |
| 4 | **Mahsulot qo'shish / tahrirlash** | Nom, tavsif, narx, chegirma, toifa, brend, ranglar, o'lchamlar va har bir o'lchamning soni, rasmlar |
| 5 | **Toifalar** | Toifa qo'shish/tahrirlash |
| 6 | **Buyurtmalar** | Ro'yxat va filtr (holat bo'yicha) |
| 7 | **Buyurtma tafsiloti** | Mijoz ma'lumoti, mahsulotlar, holatni o'zgartirish |
| 8 | **Mijozlar** | Ro'yxat (V1 da ixtiyoriy) |

## 6. Asosiy ma'lumotlar tuzilmasi

Bu tuzilma boshida `JSON` fayl/`localStorage` da, keyinchalik ma'lumotlar bazasida ishlatiladi. Maydon nomlari inglizcha (kodda), ko'rinadigan matnlar o'zbekcha.

**Product (mahsulot)**
```json
{
  "id": "p_001",
  "slug": "air-jordan-1-low",
  "name": "Air Jordan 1 Low",
  "brand": "Nike",
  "category": "krossovka",
  "price": 1250000,
  "oldPrice": null,
  "description": "Qisqa tavsif...",
  "colors": [
    { "name": "Sail / Pink Salt", "hex": "#E8E4DC", "images": ["..."] }
  ],
  "sizes": [
    { "size": "42", "stock": 5 },
    { "size": "43", "stock": 0 }
  ],
  "tags": ["yangi", "sale"],
  "isActive": true,
  "createdAt": "2026-11-25"
}
```

**Order (buyurtma)**
```json
{
  "id": "o_0001",
  "customer": { "name": "", "phone": "", "address": "" },
  "items": [
    { "productId": "p_001", "color": "", "size": "42", "qty": 1, "price": 1250000 }
  ],
  "delivery": { "method": "", "price": 0 },
  "payment": { "method": "" },
  "total": 0,
  "status": "yangi",
  "createdAt": ""
}
```
Buyurtma holatlari: `yangi` → `tasdiqlandi` → `yetkazilmoqda` → `yetkazildi` (yoki `bekor qilindi`).

**User (foydalanuvchi):** `id`, `name`, `phone`, `email`, `password` (backendda faqat shifrlangan holda), `addresses[]`, `favorites[]`.

**Category:** `id`, `name`, `slug`.

## 7. Asosiy foydalanuvchi oqimlari (User Flows)

1. **Xarid:** Bosh sahifa → Katalog → Mahsulot → o'lcham tanlash → Savatga → Savat → Checkout → Tasdiq.
2. **Qidiruv:** Qidiruv → natijalar → mahsulot.
3. **Sevimlilar:** Mahsulot/ro'yxatda yurakcha → Sevimlilar sahifasi.
4. **Admin:** Kirish → Mahsulot qo'shish → Saytda paydo bo'ladi; Yangi buyurtma → holatni o'zgartirish.

## 8. Texnologiyalar (taklif)

> Bu — taklif. Bekzod tasdiqlagandan keyin yakuniy bo'ladi.

**1–7 bosqichlar (frontend):**
- HTML, CSS (CSS o'zgaruvchilari/tokens), oddiy JavaScript (ES modullar).
- Ma'lumotlar: `data/products.json` fayli, savat/sevimlilar/buyurtmalar uchun `localStorage`.
- Animatsiyalar: CSS; murakkab joylarda GSAP (ixtiyoriy).
- Framework yo'q. Maqsad: avval asoslarni o'rganish va ishlaydigan natija ko'rish.

**8-bosqich (backend va haqiqiy ma'lumotlar):**
- Variantlar (keyinroq birgalikda tanlanadi): tayyor backend xizmati (masalan, Firebase yoki Supabase) yoki o'z serveri (Node.js + ma'lumotlar bazasi).
- Rasmlar saqlash, foydalanuvchi autentifikatsiyasi, buyurtmalarni saqlash, admin huquqlari.

**Joylashtirish (hosting):** keyinroq (statik hosting dan boshlash mumkin).

## 9. Fayl tuzilmasi (taklif)

```
/project-root
├── index.html                # Bosh sahifa
├── catalog.html              # Katalog
├── product.html              # Mahsulot sahifasi (?slug=...)
├── cart.html
├── checkout.html
├── favorites.html
├── login.html
├── profile.html
├── orders.html
├── /admin
│   ├── index.html            # Dashboard
│   ├── products.html
│   ├── product-edit.html
│   └── orders.html
├── /css
│   ├── tokens.css            # dizayn o'zgaruvchilari (dizayn-context.md dan)
│   ├── base.css              # reset, tipografiya
│   ├── components.css        # tugma, header, footer, mahsulot elementi
│   └── pages/                # sahifaga xos stillar
├── /js
│   ├── main.js
│   ├── cart.js
│   ├── favorites.js
│   ├── catalog.js
│   └── admin/
├── /data
│   └── products.json
└── /assets
    ├── /images
    └── /fonts
```

## 10. V1 chegaralari

**V1 ga kiradi:** yuqoridagi 4- va 5-bo'limlardagi asosiy sahifalar, savat, sevimlilar, buyurtma berish oqimi, oddiy admin panel, mobil va desktop uchun to'liq responsiv dizayn.

**V1 ga kirmaydi (hozircha):** onlayn to'lov integratsiyasi, ko'p tillilik, mahsulot sharhlari, kuponlar/promokodlar, email/SMS bildirishnomalar, tavsiyalar tizimi. Bular V2 uchun ro'yxatda turadi.

## 11. Muvaffaqiyat mezonlari

- Foydalanuvchi telefonda 3–4 bosishda mahsulotni topib, savatga qo'sha oladi.
- Sahifalar tez ochiladi (rasmlar optimallashtirilgan).
- Dizayn `dizayn-context.md` ga to'liq mos.
- Bekzod kodni o'qib, tushuna oladi va o'zi o'zgartira oladi.

## 12. AI agent uchun qoidalar

1. Ish boshlashdan oldin `dizayn-context.md`, `project-contex.md` va `V1Plan.md` ni o'qi.
2. Faqat `V1Plan.md` dagi **joriy bosqich** ustida ishla; keyingi bosqichga o'zboshimchalik bilan o'tma.
3. Ma'lumot tuzilmasini (6-bo'lim) o'zgartirish kerak bo'lsa, avval so'ra.
4. Ochiq savollarga (3-bo'lim) javob topilmagan joyda taxmin qilma, so'ra yoki vaqtinchalik qiymat qo'yib, belgilab qo'y.
5. Har bosqich oxirida qisqa xulosa ber: nima qilindi, qanday ishga tushiriladi, nimani tekshirish kerak.
