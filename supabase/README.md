# Supabase Backendni Ulash (Bosqich 8)

Sayt hozir ham mahalliy `data/products.json` va `localStorage` bilan to‘liq ishlaydi. Haqiqiy PostgreSQL bazasi va autentifikatsiyani yoqish uchun quyidagi 4 qadamni bajaring:

1. **Loyiha oching:** [supabase.com](https://supabase.com) saytida bepul hisob ochib, yangi loyiha (`New Project`) yarating.
2. **Jadvallarni yarating:** Chap menyudan **SQL Editor** ga kiring, [schema.sql](schema.sql) fayli ichidagi kodni nusxalab joylang va **Run** tugmasini bosing.
3. **221 ta mahsulotni yuklang:** Yangi SQL oynasida [seed.sql](seed.sql) fayli ichidagi kodni joylang va **Run** tugmasini bosing.
4. **Kalitlarni ulang:** Supabase’da **Project Settings → API** bo‘limidan `Project URL` va `anon public` kalitini olib, [js/config.js](../js/config.js) fayliga yozing:
   ```js
   export const SUPABASE_URL = 'https://sizning-loyihangiz.supabase.co';
   export const SUPABASE_ANON_KEY = 'sizning-anon-kalitingiz';
   ```

## Admin huquqini berish
Saytda ro‘yxatdan o‘tganingizdan so‘ng, Supabase **Table Editor → profiles** jadvalida o‘zingizning qatoringizdagi `role` ustunini `user` dan `admin` ga o‘zgartiring.
