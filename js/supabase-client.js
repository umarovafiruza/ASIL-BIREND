/* ==========================================================================
   ASIL BRENT — Supabase bilan ishlash moduli (Bosqich 8)
   ==========================================================================
   Bu modul faqat js/config.js da SUPABASE_URL va SUPABASE_ANON_KEY
   to'ldirilganda faollashadi. Aks holda barcha funksiyalar null qaytaradi
   va sayt localStorage rejimida ishlashda davom etadi.
   ========================================================================== */

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

let clientPromise = null;

/**
 * Backend ulanganligini tekshiradi.
 */
export function isBackendEnabled() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Supabase mijozini (singleton) yuklaydi.
 */
export async function getSupabase() {
  if (!isBackendEnabled()) return null;

  if (!clientPromise) {
    clientPromise = import('https://esm.sh/@supabase/supabase-js@2').then(({ createClient }) =>
      createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    );
  }
  return clientPromise;
}

/**
 * Bazadagi satrni frontend mahsulot formatiga o'giradi.
 */
function mapProductFromDB(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    oldPrice: row.old_price,
    description: row.description,
    colors: row.colors || [],
    sizes: row.sizes || [],
    tags: row.tags || [],
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

/**
 * Barcha faol mahsulotlarni Supabase bazasidan oladi.
 */
export async function fetchProductsFromDB() {
  const sb = await getSupabase();
  if (!sb) return null;

  const { data, error } = await sb
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('Supabase mahsulotlarni olishda xato:', error.message);
    return null;
  }

  return (data || []).map(mapProductFromDB);
}

/**
 * Buyurtmani bazaga saqlaydi va har bir mahsulot omborini kamaytiradi.
 */
export async function createOrderInDB(order) {
  const sb = await getSupabase();
  if (!sb) return null;

  const { data: userData } = await sb.auth.getUser();
  const payload = {
    id: order.id,
    user_id: userData?.user?.id || null,
    customer: order.customer,
    items: order.items,
    delivery: order.delivery,
    payment: order.payment,
    promo_code: order.promoCode || null,
    discount: order.discount || 0,
    total: order.total,
    status: order.status || 'yangi',
  };

  const { error } = await sb.from('orders').insert(payload);
  if (error) {
    console.warn('Supabase buyurtma saqlashda xato:', error.message);
    return null;
  }

  // Ombor sonini kamaytirish
  for (const item of order.items || []) {
    await sb.rpc('decrement_stock', {
      p_id: item.productId,
      p_size: String(item.size),
      p_qty: Number(item.qty) || 1,
    });
  }

  return order;
}

/**
 * Foydalanuvchi ro'yxatdan o'tishi.
 */
export async function signUpWithEmail(email, password, name) {
  const sb = await getSupabase();
  if (!sb) return { error: { message: 'Backend ulanmagan' } };

  return sb.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
}

/**
 * Foydalanuvchi kirishi.
 */
export async function signInWithEmail(email, password) {
  const sb = await getSupabase();
  if (!sb) return { error: { message: 'Backend ulanmagan' } };

  return sb.auth.signInWithPassword({ email, password });
}

/**
 * Tizimdan chiqish.
 */
export async function signOutFromDB() {
  const sb = await getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}
