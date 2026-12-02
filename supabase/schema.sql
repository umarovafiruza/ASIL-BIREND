-- ==========================================================================
-- ASIL BRENT — Supabase PostgreSQL Sxemasi (Bosqich 8)
-- Supabase Dashboard -> SQL Editor ichida ishga tushiring.
-- ==========================================================================

-- 1. Foydalanuvchi profillari (auth.users bilan bog'langan)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  addresses JSONB NOT NULL DEFAULT '[]'::jsonb,
  favorites JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Yangi foydalanuvchi ro'yxatdan o'tganda avtomatik profil yaratish
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.email, '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Admin tekshiruvi uchun yordamchi funksiya
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2. Mahsulotlar jadvali
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  old_price INTEGER CHECK (old_price IS NULL OR old_price >= 0),
  description TEXT DEFAULT '',
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);

-- 3. Buyurtmalar jadvali
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer JSONB NOT NULL,
  items JSONB NOT NULL,
  delivery JSONB NOT NULL,
  payment JSONB NOT NULL,
  promo_code TEXT DEFAULT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'yangi'
    CHECK (status IN ('yangi', 'tasdiqlandi', 'yetkazilmoqda', 'yetkazildi', 'bekor qilindi')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- 4. Sharhlar (Reviews) jadvali
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);

-- 5. Promo-kodlar jadvali
CREATE TABLE IF NOT EXISTS public.promocodes (
  code TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('percent', 'fixed')),
  value INTEGER NOT NULL CHECK (value > 0),
  min_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO public.promocodes (code, type, value, min_order, is_active) VALUES
  ('ASIL10', 'percent', 10, 300000, TRUE),
  ('YANGI50', 'fixed', 50000, 400000, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 6. Ombor sonini kamaytirish funksiyasi (buyurtma berganda)
CREATE OR REPLACE FUNCTION public.decrement_stock(p_id TEXT, p_size TEXT, p_qty INTEGER)
RETURNS VOID AS $$
DECLARE
  updated_sizes JSONB;
BEGIN
  SELECT jsonb_agg(
    CASE
      WHEN elem->>'size' = p_size THEN
        jsonb_set(
          elem,
          '{stock}',
          to_jsonb(GREATEST(0, COALESCE((elem->>'stock')::INTEGER, 0) - p_qty))
        )
      ELSE elem
    END
  )
  INTO updated_sizes
  FROM public.products, jsonb_array_elements(sizes) AS elem
  WHERE id = p_id;

  IF updated_sizes IS NOT NULL THEN
    UPDATE public.products SET sizes = updated_sizes WHERE id = p_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================================================
-- Row Level Security (RLS) — Xavfsizlik qoidalari
-- ==========================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promocodes ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Products
CREATE POLICY "Public can view active products" ON public.products
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins can manage products" ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Orders
CREATE POLICY "Users can view own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Anyone can create order" ON public.orders
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admins can update orders" ON public.orders
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Reviews
CREATE POLICY "Public can read reviews" ON public.reviews
  FOR SELECT USING (TRUE);
CREATE POLICY "Authenticated users can add review" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Promocodes
CREATE POLICY "Public can read active promocodes" ON public.promocodes
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins can manage promocodes" ON public.promocodes
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
