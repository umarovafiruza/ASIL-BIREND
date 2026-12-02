/* ==========================================================================
   Utils JS — Sahifalar o'rtasida umumiy ishlatiladigan yordamchi funksiyalar.
   ========================================================================== */

import {
  isBackendEnabled,
  fetchProductsFromDB,
  createOrderInDB,
} from './supabase-client.js';

export const CATEGORY_LABELS = {
  krossovka: 'Krossovkalar',
  klassik: 'Klassik',
  botinka: 'Botinkalar',
  sandal: 'Sandallar',
};

const FAVORITES_KEY = 'nom_favorites';
const CART_KEY = 'nom_cart';
const ORDERS_KEY = 'nom_orders';
const USER_KEY = 'nom_user';
const USERS_KEY = 'nom_users';
const PRODUCTS_KEY = 'nom_products';
const PRODUCTS_VER_KEY = 'nom_products_v';
const PRODUCTS_VERSION = '4';
const ADMIN_AUTH_KEY = 'nom_admin_auth';
const REVIEWS_KEY = 'nom_reviews';

const PROMO_CODES = {
  ASIL10: { type: 'percent', value: 10, label: '10% chegirma' },
  BRENT15: { type: 'percent', value: 15, label: '15% chegirma' },
  YANGI50: { type: 'fixed', value: 50000, label: '50 000 soʻm chegirma' },
};

export const ORDER_STATUS_LABELS = {
  yangi: 'Yangi',
  tasdiqlandi: 'Tasdiqlandi',
  yetkazilmoqda: 'Yetkazilmoqda',
  yetkazildi: 'Yetkazildi',
  'bekor qilindi': 'Bekor qilindi',
};

/**
 * Narxni o'zbekcha formatga o'tkazadi: 1250000 -> "1 250 000 soʻm"
 */
export function formatPrice(amount) {
  return `${Number(amount).toLocaleString('ru-RU')} soʻm`;
}

/**
 * localStorage'dan savatdagi mahsulotlarni o'qiydi.
 */
export function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Savatga mahsulot qo'shadi (bir xil model, rang va o'lcham bo'lsa sonini oshiradi).
 */
export function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(
    (entry) =>
      entry.productId === item.productId &&
      entry.color === item.color &&
      entry.size === item.size
  );

  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    cart.push({
      productId: item.productId,
      color: item.color,
      size: item.size,
      qty: item.qty || 1,
      price: item.price,
    });
  }

  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

/**
 * Header'dagi savat soni belgisini yangilaydi.
 */
export function updateCartBadge() {
  const badges = document.querySelectorAll('.icon-btn__badge');
  if (!badges.length) return;

  const totalQty = getCart().reduce((sum, item) => sum + (item.qty || 0), 0);
  badges.forEach((badge) => {
    badge.textContent = String(totalQty);
  });
}

/**
 * Savatdagi mahsulot sonini o'zgartiradi (0 bo'lsa o'chiradi).
 */
export function updateCartItemQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;

  const nextQty = (cart[index].qty || 1) + delta;
  if (nextQty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].qty = nextQty;
  }

  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

/**
 * Savatdan bitta qatorni o'chiradi.
 */
export function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

/**
 * Savatni to'liq tozalaydi.
 */
export function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
}

/**
 * Saqlangan buyurtmalarni o'qiydi.
 */
export function getOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Yangi buyurtmani localStorage'ga saqlaydi va qaytaradi.
 */
export function saveOrder(orderData) {
  const orders = getOrders();
  const nextNumber = String(orders.length + 1).padStart(4, '0');
  const newOrder = {
    id: `o_${nextNumber}`,
    ...orderData,
    status: 'yangi',
    createdAt: new Date().toISOString(),
  };
  orders.unshift(newOrder);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  if (isBackendEnabled()) {
    createOrderInDB(newOrder).catch((err) =>
      console.warn('Buyurtmani bazaga yuborishda xato:', err)
    );
  }
  return newOrder;
}

/**
 * localStorage'dan sevimli mahsulot ID'larini o'qiydi.
 */
export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Sevimli holatini saqlaydi va tugma atributini yangilaydi.
 */
export function toggleFavorite(productId, button) {
  const favorites = getFavorites();
  const exists = favorites.includes(productId);
  const updated = exists
    ? favorites.filter((id) => id !== productId)
    : [...favorites, productId];

  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  button.setAttribute('aria-pressed', String(!exists));
}

/**
 * Bitta mahsulot kartasini DOM elementi sifatida yaratadi.
 */
export function createProductCard(product, index, favorites) {
  const article = document.createElement('article');
  article.className = 'product-card reveal';
  // Ketma-ket 70ms kechikish (dizayn-context.md 7-bo'lim)
  article.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`);

  const firstColor = product.colors[0];
  const imageSrc = firstColor?.images[0] || '';
  const categoryName = CATEGORY_LABELS[product.category] || product.category;
  const isFav = favorites.includes(product.id);
  const hasDiscount = typeof product.oldPrice === 'number' && product.oldPrice > product.price;

  article.innerHTML = `
    <div class="product-card__media">
      <a href="product.html?slug=${encodeURIComponent(product.slug)}" class="product-card__link">
        <img
          src="${imageSrc}"
          alt="${product.brand} ${product.name}, yon tomondan koʻrinishi"
          class="product-card__img"
          loading="lazy"
          decoding="async"
        >
      </a>
      ${hasDiscount ? '<span class="product-card__badge">Sale</span>' : ''}
      <button
        type="button"
        class="product-card__fav"
        aria-label="${product.name}ni sevimlilarga qoʻshish"
        aria-pressed="${isFav}"
        data-fav-id="${product.id}"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
          <path d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 8.8 6c1.5 0 2.6.8 3.2 1.8.6-1 1.7-1.8 3.2-1.8a4.3 4.3 0 0 1 4.3 4.3c0 5.5-7.5 10.2-7.5 10.2z"></path>
        </svg>
      </button>
    </div>
    <a href="product.html?slug=${encodeURIComponent(product.slug)}" class="product-card__body">
      <h3 class="product-card__title">${product.brand} ${product.name}</h3>
      <p class="product-card__meta">${categoryName}</p>
      <div class="product-card__prices">
        <span class="product-card__price">${formatPrice(product.price)}</span>
        ${hasDiscount ? `<span class="product-card__old-price">${formatPrice(product.oldPrice)}</span>` : ''}
      </div>
    </a>
  `;

  const favBtn = article.querySelector('[data-fav-id]');
  favBtn.addEventListener('click', () => toggleFavorite(product.id, favBtn));

  return article;
}

/**
 * IntersectionObserver yordamida elementlarni ekranga kirganda bir marta ko'rsatadi.
 */
export function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal:not(.is-visible)');
  if (!elements.length) return;

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !('IntersectionObserver' in window)
  ) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   Foydalanuvchi (Auth va Profil) yordamchi funksiyalari (V1 frontend namunasi)
   ========================================================================== */

/**
 * Hozirgi tizimga kirgan foydalanuvchini qaytaradi (yoki null).
 */
export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Yangi foydalanuvchini ro'yxatdan o'tkazadi va tizimga kiritadi.
 */
export function registerUser({ name, phone, email = '', password }) {
  const users = getRegisteredUsers();
  const normalizedPhone = phone.replace(/\s+/g, '');
  const exists = users.some((u) => u.phone.replace(/\s+/g, '') === normalizedPhone);

  if (exists) {
    return { ok: false, error: 'Bu telefon raqami bilan hisob allaqachon mavjud.' };
  }

  const newUser = {
    id: `u_${Date.now()}`,
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim(),
    password,
    addresses: [],
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveRegisteredUsers(users);

  const sessionUser = { ...newUser };
  delete sessionUser.password;
  localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
}

/**
 * Telefon raqami va parol bo'yicha tizimga kiradi.
 */
export function loginUser({ phone, password }) {
  const users = getRegisteredUsers();
  const normalizedPhone = phone.replace(/\s+/g, '');
  const found = users.find(
    (u) => u.phone.replace(/\s+/g, '') === normalizedPhone && u.password === password
  );

  if (!found) {
    return { ok: false, error: 'Telefon raqami yoki parol notoʻgʻri.' };
  }

  const sessionUser = { ...found };
  delete sessionUser.password;
  localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
  return { ok: true, user: sessionUser };
}

/**
 * Tizimdan chiqish.
 */
export function logoutUser() {
  localStorage.removeItem(USER_KEY);
}

/**
 * Profil ma'lumotlarini yangilaydi (ism, telefon, email, manzillar).
 */
export function updateUserProfile(updates) {
  const current = getCurrentUser();
  if (!current) return null;

  const updated = { ...current, ...updates };
  localStorage.setItem(USER_KEY, JSON.stringify(updated));

  const users = getRegisteredUsers();
  const idx = users.findIndex((u) => u.id === current.id);
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...updates };
    saveRegisteredUsers(users);
  }

  return updated;
}

/* ==========================================================================
   Mahsulotlar va Admin yordamchi funksiyalari (V1 localStorage sinxronizatsiya)
   ========================================================================== */

/**
 * Mahsulotlarni localStorage'dan oladi; bo'sh bo'lsa products.json dan yuklab saqlaydi.
 */
export async function getProducts(jsonUrl = 'data/products.json') {
  if (isBackendEnabled()) {
    const dbProducts = await fetchProductsFromDB();
    if (Array.isArray(dbProducts) && dbProducts.length) {
      saveProducts(dbProducts);
      return dbProducts;
    }
  }

  try {
    const ver = localStorage.getItem(PRODUCTS_VER_KEY);
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (ver === PRODUCTS_VERSION && raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    // localStorage xatosi bo'lsa JSON dan yuklaymiz
  }

  const res = await fetch(jsonUrl);
  if (!res.ok) throw new Error('Mahsulotlar faylini yuklab boʻlmadi');
  const products = await res.json();
  saveProducts(products);
  return products;
}

/**
 * Mahsulotlar ro'yxatini localStorage'ga saqlaydi.
 */
export function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  localStorage.setItem(PRODUCTS_VER_KEY, PRODUCTS_VERSION);
}

/**
 * Buyurtma holatini yangilaydi.
 */
export function updateOrderStatus(orderId, nextStatus) {
  const orders = getOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return null;
  target.status = nextStatus;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return target;
}

/**
 * Admin kirish holatini tekshiradi (V1 demo: login "admin", parol "admin123").
 */
export function isAdminLoggedIn() {
  return localStorage.getItem(ADMIN_AUTH_KEY) === '1';
}

export function loginAdmin(username, password) {
  if (username.trim() === 'admin' && password === 'admin123') {
    localStorage.setItem(ADMIN_AUTH_KEY, '1');
    return { ok: true };
  }
  return { ok: false, error: 'Login yoki parol notoʻgʻri (namuna: admin / admin123).' };
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_AUTH_KEY);
}

/* ==========================================================================
   V2: Promokodlar va Mahsulot sharhlari
   ========================================================================== */

/**
 * Promokodni tekshiradi va chegirma summasini hisoblaydi.
 */
export function validatePromoCode(code, subtotal) {
  const normalized = String(code || '').trim().toUpperCase();
  const promo = PROMO_CODES[normalized];
  if (!promo) {
    return { ok: false, discount: 0, error: 'Promokod topilmadi (namuna: ASIL10, YANGI50).' };
  }

  const discount =
    promo.type === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : Math.min(subtotal, promo.value);

  return { ok: true, code: normalized, discount, label: promo.label };
}

/**
 * Mahsulot sharhlarini localStorage'dan oladi.
 */
export function getProductReviews(productId) {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    const all = raw ? JSON.parse(raw) : {};
    if (!all.p_001) {
      all.p_001 = [
        {
          id: 'r_seed_1',
          author: 'Jamshid',
          rating: 5,
          text: 'Oʻlchami aniq tushdi, charmi juda yumshoq ekan. Tavsiya qilaman.',
          createdAt: '2026-11-26',
        },
      ];
    }
    return all[productId] || [];
  } catch {
    return [];
  }
}

/**
 * Yangi sharh qo'shadi va yangilangan ro'yxatni qaytaradi.
 */
export function addProductReview(productId, { author, rating, text }) {
  let all = {};
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    all = raw ? JSON.parse(raw) : {};
  } catch {
    all = {};
  }
  const list = all[productId] || getProductReviews(productId);
  list.unshift({
    id: `r_${Date.now()}`,
    author: author.trim(),
    rating: Number(rating),
    text: text.trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  });
  all[productId] = list;
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
  return list;
}
