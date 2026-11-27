# V1 Plan — Erkaklar oyoq kiyimi onlayn do'koni

> Bosqichma-bosqich qurilish rejasi. Har bir bosqich **ishlaydigan natija** bilan tugaydi, shunda istalgan joyda to'xtab, ko'rish va tuzatish mumkin.
> Bog'liq fayllar: `dizayn-context.md` (dizayn qoidalari), `project-contex.md` (loyiha konteksti).

## Umumiy qoidalar

- Bir vaqtda **faqat bitta bosqich**. Bosqich "Tayyor mezoni" bajarilmaguncha keyingisiga o'tilmaydi.
- Har bosqich oxirida: mobil (375px) va desktop (1440px) da tekshiruv + qisqa xulosa.
- Dizayn qiymatlari faqat `tokens.css` dagi o'zgaruvchilardan olinadi.
- Kod sodda va izohli bo'ladi (loyiha egasi o'rganuvchi).

## Yo'l xaritasi

| Bosqich | Nomi | Natija |
|---|---|---|
| 0 | Tayyorgarlik | Qarorlar va materiallar tayyor |
| 1 | Poydevor | Dizayn tizimi, header va footer |
| 2 | Bosh sahifa | Ishlaydigan, chiroyli bosh sahifa |
| 3 | Katalog | Filtr va saralash bilan mahsulotlar ro'yxati |
| 4 | Mahsulot sahifasi | To'liq mahsulot sahifasi |
| 5 | Savat va buyurtma | Xarid oqimi (frontend) |
| 6 | Sevimlilar, kirish, profil | Foydalanuvchi qismi tugaydi |
| 7 | Admin panel | Mahsulot va buyurtmalarni boshqarish (frontend) |
| 8 | Backend va haqiqiy ma'lumotlar | Sayt haqiqiy ma'lumot bilan ishlaydi |
| 9 | Sayqal va ishga tushirish | Tezlik, SEO, qulaylik, hosting |

---

## Bosqich 0 — Tayyorgarlik

**Maqsad:** qurilishni boshlashdan oldin hal bo'lishi kerak bo'lgan narsalarni aniqlash.

**Vazifalar**
- [ ] `project-contex.md` dagi ochiq savollarga javob berish (3-bo'lim).
- [ ] Brend nomi (vaqtincha nom bo'lsa ham) va oddiy matnli logotip.
- [ ] Qo'shimcha dizayn referenslarini yig'ish va `dizayn-context.md` ga qisqa tahlil qo'shish.
- [ ] Dizayn tokenlarini (ranglar, shrift, radius) tasdiqlash. Ayniqsa burchak yumaloqligi.
- [ ] Boshlang'ich katalog: kamida **8–12 ta** mahsulot (nom, narx, toifa, o'lchamlar, rasmlar).
- [ ] Rasmlarni tayyorlash (bir xil fon, bir xil nisbat).
- [ ] Antigravity'da loyiha papkasini ochish va 3 ta `.md` faylni papka ichiga qo'yish.

**Tayyor mezoni:** nom, tasdiqlangan dizayn tokenlari va kamida 8 ta mahsulot ma'lumoti + rasmlari tayyor.

---

## Bosqich 1 — Poydevor

**Maqsad:** keyingi hamma narsa tayanadigan asos.

**Vazifalar**
- [ ] Fayl tuzilmasini yaratish (`project-contex.md`, 9-bo'lim).
- [ ] `tokens.css`: ranglar, shrift, oraliq, radius, animatsiya qiymatlari.
- [ ] `base.css`: reset, tipografiya, matn o'lchamlari, `prefers-reduced-motion`.
- [ ] Shriftni ulash (o'zbek belgilari `oʻ`, `gʻ`, `ʼ` to'g'ri chiqishini tekshirish).
- [ ] **Header** (logo, qidiruv, savat, sevimlilar, toifalar menyusi) desktop va mobil (burger menyu) uchun.
- [ ] **Footer**.
- [ ] Umumiy komponentlar: asosiy/ikkinchi darajali tugma, input, breadcrumb.
- [ ] Bo'sh "namuna sahifa": komponentlar to'g'ri ko'rinishini tekshirish uchun.

**Tayyor mezoni:** header va footer ikkala o'lchamda ham ishlaydi; hamma rang va o'lcham tokenlardan olingan; qattiq yozilgan qiymat yo'q.

---

## Bosqich 2 — Bosh sahifa

**Maqsad:** saytning "yuzi". Dizayn kayfiyati shu yerda belgilanadi.

**Vazifalar**
- [ ] Hero: katta tipografiya + kuchli poyabzal rasmi, bitta aniq harakatga chaqiruv.
- [ ] Toifalar bo'limi.
- [ ] "Yangi kelganlar" mahsulotlar qatori (mahsulot elementi komponenti).
- [ ] "Mashhur / Tanlangan" bo'lim.
- [ ] Qisqa ishonch bloki (yetkazib berish, qaytarish, original mahsulot).
- [ ] Sahifa kirish animatsiyalari (`dizayn-context.md`, 7-bo'lim).
- [ ] Mahsulotlarni `data/products.json` dan o'qib chiqarish.

**Tayyor mezoni:** bosh sahifa mobil va desktopda tayyor; animatsiyalar silliq; Lighthouse'da jiddiy xato yo'q.

---

## Bosqich 3 — Katalog

**Vazifalar**
- [ ] Mahsulotlar tarmog'i (mobil 2, planshet 3, desktop 4 ustun).
- [ ] Filtrlar: toifa, o'lcham, rang, narx oralig'i, brend. Mobilda filtr alohida panel sifatida.
- [ ] Saralash: yangi, arzon → qimmat, qimmat → arzon.
- [ ] Faol filtrlar ko'rsatkichi va "Tozalash".
- [ ] Qidiruv (nom va brend bo'yicha).
- [ ] Bo'sh natija holati.
- [ ] Skeleton/yuklanish holati.

**Tayyor mezoni:** filtr va saralash to'g'ri ishlaydi; sahifa havolasi filtrlarni saqlaydi (`?category=...`).

---

## Bosqich 4 — Mahsulot sahifasi

**Maqsad:** eng muhim sahifa; referens (Nike) asosida.

**Vazifalar**
- [ ] Galereya: katta rasm + thumbnail'lar, mobilda surish (swipe).
- [ ] Ma'lumot bloki: nom, reyting (ixtiyoriy), narx, chegirma.
- [ ] Rang tanlash (rangga qarab rasmlar almashadi).
- [ ] O'lcham tanlagich (mavjud/mavjud emas/tanlangan holatlari) + O'lchamlar jadvali (modal).
- [ ] "Savatga qo'shish" va "Sevimli" tugmalari; o'lcham tanlanmagan holat xabari.
- [ ] Tavsif va xususiyatlar ro'yxati; yetkazib berish qatori.
- [ ] Mobilda yopishqoq "Savatga" paneli.
- [ ] "O'xshash mahsulotlar" qatori.

**Tayyor mezoni:** to'liq mahsulot sahifasi ikkala o'lchamda; hamma holatlar (tanlangan, mavjud emas, xato) ishlaydi.

---

## Bosqich 5 — Savat va buyurtma berish

**Vazifalar**
- [ ] `cart.js`: qo'shish, o'chirish, sonini o'zgartirish, `localStorage` da saqlash.
- [ ] Header'dagi savat sonini yangilash.
- [ ] Savat sahifasi/paneli (bo'sh savat holati bilan).
- [ ] Checkout formasi: ism, telefon, manzil, yetkazib berish usuli, to'lov usuli.
- [ ] Forma tekshiruvi (validatsiya) va aniq xato xabarlari.
- [ ] Buyurtmani saqlash (hozircha `localStorage`) va "Buyurtma tasdiqlandi" sahifasi.

**Tayyor mezoni:** foydalanuvchi mahsulot tanlab, buyurtma bera oladi; sahifa yangilanganda savat saqlanib qoladi.

---

## Bosqich 6 — Sevimlilar, kirish va profil

**Vazifalar**
- [ ] Sevimlilar: qo'shish/olib tashlash, sevimlilar sahifasi.
- [ ] Kirish va ro'yxatdan o'tish sahifalari (hozircha frontend namunasi).
- [ ] Profil: shaxsiy ma'lumotlar va manzillar.
- [ ] "Mening buyurtmalarim" (tarix va holat).
- [ ] Statik sahifalar: Biz haqimizda, Aloqa, Yetkazib berish, Qaytarish; 404.

**Tayyor mezoni:** foydalanuvchi qismi (User) to'liq tugagan.

---

## Bosqich 7 — Admin panel (frontend)

**Vazifalar**
- [ ] Admin kirish sahifasi.
- [ ] Dashboard: bugungi buyurtmalar, jami savdo, kam qolgan mahsulotlar.
- [ ] Mahsulotlar ro'yxati (qidirish, tahrirlash, faol/nofaol).
- [ ] Mahsulot qo'shish/tahrirlash formasi (rasm, o'lchamlar va ularning soni, narx, chegirma).
- [ ] Buyurtmalar ro'yxati va tafsiloti, holatni o'zgartirish.
- [ ] Admin dizayni: user qismi bilan bir xil uslubda, lekin ko'proq funksional va ixcham.

**Tayyor mezoni:** admin mahsulot qo'shsa, katalogda ko'rinadi; buyurtma holatini o'zgartira oladi (hozircha `localStorage` bilan).

> **Eslatma:** shu bosqich oxirida butun sayt frontend prototip sifatida to'liq ishlaydi. Bu **V1 ning asosiy nuqtasi**.

---

## Bosqich 8 — Backend va haqiqiy ma'lumotlar

**Vazifalar**
- [ ] Backend yo'lini tanlash (tayyor xizmat yoki o'z serveri), birgalikda qaror.
- [ ] Mahsulotlar va rasmlarni bazaga ko'chirish.
- [ ] Haqiqiy foydalanuvchi autentifikatsiyasi (parollar shifrlangan holda).
- [ ] Buyurtmalarni bazaga saqlash.
- [ ] Admin huquqlarini himoyalash (faqat admin kira oladi).
- [ ] Ombor sonini buyurtmaga qarab kamaytirish.

**Tayyor mezoni:** ma'lumotlar `localStorage` da emas, bazada; admin va user alohida huquqlar bilan ishlaydi.

---

## Bosqich 9 — Sayqal va ishga tushirish

**Vazifalar**
- [ ] Tezlik: rasmlarni siqish, `lazy loading`, shrift optimallashtirish.
- [ ] Qulaylik (a11y): kontrast, klaviatura bilan boshqarish, `alt` matnlar.
- [ ] SEO: sarlavhalar, meta tavsiflar, ulashish uchun rasm (Open Graph).
- [ ] Har xil brauzer va telefonlarda sinash.
- [ ] Domen va hosting; saytni ishga tushirish.
- [ ] Yakuniy dizayn tekshiruvi: `dizayn-context.md` ning 11-bo'limidagi taqiqlar buzilmaganini tekshirish.

**Tayyor mezoni:** sayt internetda ochiq, tez va ishonchli ishlaydi.

---

## V2 uchun g'oyalar (hozir qilinmaydi)

Onlayn to'lov, rus tili, sharhlar va reyting, kuponlar/promokodlar, email/SMS bildirishnomalar, o'xshash mahsulotlar tavsiyasi, mijozlar sahifasi (admin).

---

## Antigravity uchun boshlash namunasi

> Mana shu loyiha papkasidagi `dizayn-context.md`, `project-contex.md` va `V1Plan.md` fayllarini to'liq o'qi. Hozir faqat **Bosqich 1 — Poydevor** ustida ishla. Boshqa bosqichlarga o'tma. Kodni sodda va izohli yoz, men o'rganuvchiman. Tugagach, nima qilingani va qanday ishga tushirilishini qisqa tushuntir.
