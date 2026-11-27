# Dizayn Context — Erkaklar oyoq kiyimi onlayn do'koni

> Bu fayl loyihadagi **barcha dizayn qarorlari** uchun yagona manba. Har bir sahifa, komponent va animatsiya shu qoidalarga bo'ysunishi shart. Qoidalar bilan ziddiyat bo'lsa, shu fayl ustun turadi.

---

## 1. Dizayn falsafasi

**Bir jumlada:** *Tinch, toza va jim sahifa. Lekin har bir detali o'ylangan va esda qoladigan.*

- Bir tomondan **minimal**: kam rang, kam element, ko'p bo'sh joy.
- Ikkinchi tomondan **dahshat**: katta va sifatli poyabzal fotosurati, nafis tipografiya, silliq harakat, aniq detallar.
- Poyabzal — qahramon. Sahifadagi hamma narsa poyabzalga xizmat qiladi, uning diqqatini o'g'irlamaydi.
- "Dahshat" effekti ko'p narsa qo'shishdan emas, **to'g'ri narsalarni qoldirishdan** keladi.
- Premium his: shoshilmaydigan ritm, kengroq oraliqlar, aniq tekislash.

---

## 2. Referens tahlili

### Referens №1 — Nike, "Air Jordan 1 Low" mahsulot sahifasi

Bu referensdan olinadigan narsalar:

| Jihat | Referensda | Biz uchun xulosa |
|---|---|---|
| Ranglar | Oq fon, och kulrang yuzalar, qora matn. Faqat "Sale" qizil. | Neytral palitra + **bitta** urg'u rangi, faqat muhim joyda |
| Mahsulot rasmi | Katta, chap tomonda, kulrang sokin fonda | Rasm sahifaning markazi; fon rasmni ko'rsatadi, raqobatlashmaydi |
| Joylashuv | Chapda galereya, o'ngda ma'lumot | Mahsulot sahifasi uchun asosiy maket (desktop) |
| Galereya | Katta rasm + 4 ta kichik rasm (+4 yana) | Thumbnail qatori, bosilganda katta rasm almashadi |
| Narx | Nom → reyting → narx → izoh | Ierarxiya: nom > narx > qolgani |
| Tanlovlar | Rang va o'lcham, o'lchamlar tarmoq (grid) ko'rinishida | Aniq, bosishga qulay o'lcham tanlagich |
| Harakat tugmalari | "Add to Bag" va "Favorite" yonma-yon | Asosiy harakat (savatga) bitta, ikkinchi darajali harakat (sevimli) kuchsizroq |
| Yo'l-yo'riq | Breadcrumb (Clothes and shoes › Shoes) | Katalog va mahsulot sahifalarida breadcrumb |
| Qo'shimcha | Yetkazib berish haqida bitta qator | Qisqa, bir qatorli ishonch xabarlari |

Bu referensdan **olinmaydigan** narsalar:
- Sahifa atrofidagi yumaloq "karta/ramka" (bu faqat dizayn taqdimoti uchun).
- Ingliz tilidagi matnlar va dollar. Sayt o'zbek tilida bo'ladi.

### Keyingi referenslar
Bekzod qo'shimcha referenslar yuboradi. Har bir yangi referensdan keyin shu bo'limga **qisqa tahlil** qo'shiladi (nima yoqdi, nimani olamiz, nimani olmaymiz).

---

## 3. Ranglar (Design Tokens)

Boshlang'ich yo'nalish. Referens va minimal yo'nalishga asoslangan; yakuniy ranglar Bekzod bilan tasdiqlanadi.

```css
:root {
  /* Asosiy */
  --color-bg:            #FFFFFF;  /* sahifa foni */
  --color-surface:       #F3F3F2;  /* tugma, input, yengil yuzalar */
  --color-surface-media: #E6E6E4;  /* mahsulot rasmi ortidagi tekis fon */
  --color-border:        #E2E2E0;  /* ingichka chiziqlar */

  /* Matn */
  --color-text:          #0A0A0A;  /* sarlavha va asosiy matn */
  --color-text-muted:    #6B6B6B;  /* ikkinchi darajali matn */
  --color-text-subtle:   #9A9A98;  /* izoh, placeholder */

  /* Harakat */
  --color-action:        #0A0A0A;  /* asosiy tugma (qora) */
  --color-action-text:   #FFFFFF;

  /* Urg'u — FAQAT chegirma/sale va xato holatlari uchun */
  --color-accent:        #D7261E;
  --color-success:       #1F7A4D;
}
```

**Qoidalar:**
- Sahifaning ~90% qismi oq, kulrang va qora bo'ladi.
- Urg'u rangi (`--color-accent`) bitta vazifa uchun: **Sale / chegirma**. Dekoratsiya uchun ishlatilmaydi.
- Rangli elementlarni poyabzalning o'zi beradi.
- Mahsulot rasmi fonida **gradient ishlatilmaydi**: tekis (flat) neytral fon.

---

## 4. Tipografiya

Tipografiya bu dizaynning asosiy bezagi. Rasmdan keyin eng kuchli vosita.

- **Shrift oilasi:** `Inter` (yoki `Inter Tight` sarlavhalar uchun). Google Fonts'dan yuklanadi.
  - Muhim: o'zbek lotin harflari (`oʻ`, `gʻ`, `ʼ`) to'g'ri ko'rinishi kerak. Shrift shu belgilarni qo'llab-quvvatlashi **tekshiriladi**.
- **Fallback:** `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`

| Daraja | Mobil | Desktop | Og'irlik | Tracking | Qator balandligi |
|---|---|---|---|---|---|
| Hero sarlavha | 40px | 88–120px | 700 | −0.03em | 0.95–1.0 |
| H1 (sahifa) | 32px | 48px | 600 | −0.02em | 1.1 |
| H2 (bo'lim) | 24px | 32px | 600 | −0.015em | 1.15 |
| H3 | 18px | 20px | 600 | −0.01em | 1.25 |
| Matn | 15px | 16px | 400 | 0 | 1.6 |
| Kichik matn | 13px | 14px | 400 | 0 | 1.5 |
| Yorliq (label) | 11–12px | 12px | 500–600 | +0.08em, UPPERCASE | 1.2 |

**Qoidalar:**
- Katta sarlavhalar zich (tight tracking) va kuchli bo'ladi. Shu "dahshat" hissini beradi.
- Bir sahifada maksimum 3 xil o'lcham va 2 xil og'irlik ishlatishga intiling.
- Matn qatori uzunligi: maksimum ~65 belgi.

---

## 5. Oraliq va maket (Layout)

```css
:root {
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
  --space-5: 24px;  --space-6: 32px;  --space-7: 48px;  --space-8: 64px;
  --space-9: 96px;  --space-10: 144px;

  --container-max: 1360px;
  --gutter: 20px;           /* mobil */
  --gutter-lg: 48px;        /* desktop */
}
```

- **8px tizimi:** hamma oraliq shu qadamlardan olinadi.
- **Breakpointlar (mobile-first):** `480px`, `768px`, `1024px`, `1280px`.
- Bo'limlar orasidagi vertikal oraliq: mobil `64px`, desktop `96–144px`. Bo'sh joydan tortinmang, minimalizm shundan nafas oladi.
- Grid: mobilda 2 ustun (mahsulot ro'yxati), planshetda 3, desktopda 4.

### Burchak va chegaralar
Referensda rasm freymi yumshoq yumaloq burchakli. Boshlang'ich qaror:

```css
:root {
  --radius-media: 16px;  /* mahsulot rasmi freymi */
  --radius-ui:    8px;   /* input, o'lcham tanlagich */
  --radius-btn:   999px; /* tugmalar: pill (referensdagi yumshoq hissiyot) */
}
```

> **Tasdiqlash kerak:** Bekzodning avvalgi saytlaridagi didi burchaklarni tekis va chegarasiz afzal ko'rgan. Shuning uchun birinchi maketdan keyin shu qiymatlar ko'rib chiqiladi. Hamma qiymat token bo'lgani uchun o'zgartirish bir joydan bajariladi.

---

## 6. Komponentlar

### 6.1 Header
- Chapda logo (matn ko'rinishidagi wordmark), o'rtada qidiruv, o'ngda: Savat va Sevimlilar.
- Pastda asosiy menyu: **Erkaklar poyabzali** toifalari (masalan: Krossovkalar, Klassik, Botinkalar, Sandallar, Yangi, Sale). "Sale" — urg'u rangida.
- Desktopda yopishqoq (sticky), pastga skroll qilinganda yengil yashirinadi, yuqoriga skrollda qaytadi.
- Mobilda: logo, qidiruv ikonkasi, savat, menyu (burger). To'liq ekranli menyu.

### 6.2 Mahsulot elementi (ro'yxatda)
- Rasm: kvadrat yoki 4:5 nisbat, tekis neytral fon (`--color-surface-media`).
- Ostida: nom (500), toifa (muted), narx (600). Chegirma bo'lsa eski narx chizilgan.
- **Soya yo'q, ramka yo'q, gradient yo'q.** Faqat rasm va matn.
- Hover (desktop): ikkinchi rasmga yengil almashish yoki rasm `scale(1.04)`; "Sevimli" belgisi paydo bo'ladi.

### 6.3 Mahsulot sahifasi (referens asosida)
- **Desktop:** chapda galereya (~60%), o'ngda ma'lumot (~40%), ma'lumot qismi `position: sticky`.
- **Mobil:** galereya tepada (surish/swipe bilan), keyin ma'lumot; **"Savatga" tugmasi pastda yopishqoq**.
- Ma'lumot tartibi: nom → reyting → narx → rang tanlash → o'lcham tanlash (+ o'lchamlar jadvali havolasi) → "Savatga" va "Sevimli" → qisqa tavsif → yetkazib berish xabari.
- O'lcham tanlagich: tarmoq (grid). Holatlari: oddiy, hover, tanlangan (qora fon), mavjud emas (chiziqli/xira, bosilmaydi).
- O'lcham tanlanmasdan "Savatga" bosilsa: o'lcham bo'limi yengil silkinadi va "O'lchamni tanlang" xabari chiqadi.

### 6.4 Tugmalar
- **Asosiy:** qora fon, oq matn, balandlik 52px, matn 14–15px / 600.
- **Ikkinchi darajali:** och kulrang fon (`--color-surface`) yoki faqat matn + tagiga chiziq.
- Hover: yengil fon o'zgarishi (200ms). Bosilganda: `scale(0.98)`.
- Tugma matnlari aniq va jonli: "Savatga qo'shish", "Buyurtma berish" (umumiy "Boshlash"/"Submit" kabi so'zlardan qoching).

### 6.5 Formalar (checkout, kirish)
- Input: balandlik 52px, `--color-surface` fon, fokusda qora ingichka chiziq.
- Label inputning ustida, doim ko'rinib turadi (faqat placeholder emas).
- Xato xabari: input ostida, `--color-accent`, aniq va qisqa.

### 6.6 Savat
- Mobilda to'liq sahifa, desktopda o'ngdan chiqadigan panel (drawer) yoki alohida sahifa.
- Har bir qatorda: rasm, nom, o'lcham, soni (− / +), narx, o'chirish.
- Pastda jami summa va katta "Buyurtma berish" tugmasi.
- Bo'sh savat: qisqa matn va katalogga havola.

### 6.7 Footer
- Oddiy: aloqa, toifalar, ijtimoiy tarmoqlar, huquqiy havolalar. Tinch, kulrang-oq, kam element.

---

## 7. Harakat va animatsiyalar

**Printsip:** harakat tinch, tez va maqsadli bo'ladi. U ko'zga tushmasligi, lekin yo'qligi sezilishi kerak.

```css
:root {
  --ease-out:  cubic-bezier(0.2, 0.7, 0.2, 1);
  --dur-fast:  180ms;   /* hover, tugma */
  --dur-base:  320ms;   /* panel, dropdown */
  --dur-slow:  700ms;   /* sahifa kirish, hero */
}
```

- **Sahifa kirishi:** elementlar pastdan 16–24px siljib, yengil paydo bo'ladi (`opacity` + `translateY`), ketma-ket 60–80ms kechikish bilan.
- **Skroll animatsiyalari:** faqat bir marta ishlaydi (IntersectionObserver), qaytib o'ynamaydi.
- **Rasm hover:** `transform: scale(1.04)`, 500ms.
- **Galereya almashinuvi:** crossfade 250ms.
- **Savatga qo'shilganda:** savat ikonkasidagi son yengil "bounce" bilan yangilanadi, qisqa tasdiq xabari.
- Faqat `transform` va `opacity` animatsiya qilinadi (silliqlik uchun). `width/height/top/left` animatsiya qilinmaydi.
- **GSAP** faqat murakkab hero/skroll sahnalari kerak bo'lsa ishlatiladi. Oddiy narsalar uchun CSS yetarli.
- `prefers-reduced-motion: reduce` bo'lsa, animatsiyalar o'chiriladi yoki minimal qilinadi.
- Skroll "sakrashi" (jank), keskin sakrashlar va bo'limlar orasida loyqa rang o'tishlari **bo'lmasligi** shart.

---

## 8. Rasm va media qoidalari

- Poyabzal rasmlari: tekis neytral fonda, bir xil burchak va nisbatda. Bir xillik premium hissini beradi.
- Har mahsulotga kamida 4 ta rasm: yon tomon, yuqoridan, detal, tag (taglik).
- Formatlar: `WebP/AVIF`, `srcset` bilan turli o'lchamlar. Birinchi ekrandan pastdagi rasmlarga `loading="lazy"`.
- Barcha rasmlarga `alt` matni (masalan: "Oq charm krossovka, yon tomondan ko'rinishi").
- Rasm nisbati o'zgarmasligi uchun `aspect-ratio` beriladi (sahifa "sakramasligi" uchun).

---

## 9. Til va matn uslubi

- Sayt tili: **o'zbek (lotin)**. To'g'ri apostrof va tutuq belgisi: `oʻ`, `gʻ`, `ʼ`.
- Ohang: qisqa, aniq, iliq. Reklama shov-shuvi yo'q.
- Raqamlar: narx `1 250 000 so'm` ko'rinishida (probel bilan ajratilgan).
- Matnda emoji **ishlatilmaydi**.

---

## 10. Responsivlik va qulaylik (UX / A11y)

- **Mobile-first.** Avval 375px kenglikda yasaladi, keyin kengaytiriladi.
- Bosiladigan elementlar kamida **44×44px**.
- Kontrast: matn va fon o'rtasida WCAG AA (4.5:1) dan past bo'lmasin.
- Fokus holati ko'rinadigan bo'lishi shart (klaviatura uchun).
- Semantik HTML: `header`, `nav`, `main`, `section`, `footer`, `button` (div emas).
- Yuklanish holatlari: skeleton (rasm joyi bo'sh turadi, sakramaydi).
- Bo'sh holatlar (qidiruv natijasi yo'q, savat bo'sh) uchun alohida, qisqa dizayn.

---

## 11. Qat'iy TAQIQLAR (Negative rules)

Quyidagilarni **qilma**:

- Emoji va stikerlar.
- Rasm yoki fonlarda gradient.
- Og'ir soyalar (`box-shadow`). Kerak bo'lsa, juda yengil va kamdan-kam.
- "Umumiy SaaS" ko'rinishi: rangli gradient tugmalar, ikonkalarga to'la xususiyatlar bo'limi.
- Ortiqcha ikonkalar: faqat zarur bo'lganlari (savat, sevimli, qidiruv, menyu, yopish).
- Bir sahifada 2 tadan ortiq urg'u rangi.
- Skroll sakrashi, qotishlar va keskin animatsiyalar.
- Bo'limlar orasida loyqa, "kir" kulrang rang o'tishlari.
- "Boshlash", "Submit", "Click here" kabi bema'ni tugma matnlari.
- Avtomatik ijro etiladigan ovoz yoki video bilan ovoz.
- Dizaynda o'zboshimchalik: shu faylda yo'q narsani qo'shishdan oldin so'ra.

---

## 12. AI agent (Antigravity) uchun ish tartibi

1. Har qanday UI ishidan oldin shu faylni to'liq o'qi.
2. Ranglar, oraliq, shrift va radiuslarni **faqat CSS o'zgaruvchilaridan** ol. Qattiq yozilgan (hardcoded) qiymat ishlatma.
3. Bir vaqtda **bitta** sahifa/komponent ustida ishla. Oldinga yugurma.
4. Kodni sodda, o'qilishi oson yoz va izohlar qoldir: loyiha egasi o'rganuvchi.
5. Shu fayldagi qoida bilan loyiha ehtiyoji to'qnashsa, avval savol ber, o'zing hal qilma.
6. Har bir ishdan keyin mobil (375px) va desktop (1440px) ko'rinishini tekshir.
