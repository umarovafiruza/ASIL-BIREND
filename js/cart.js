/* ==========================================================================
   Cart JS — Savat sahifasini chizish, sonini o'zgartirish va o'chirish.
   ========================================================================== */

import {
  formatPrice,
  getCart,
  getProducts,
  removeCartItem,
  updateCartItemQty,
} from './utils.js';

let productMap = new Map();

document.addEventListener('DOMContentLoaded', async () => {
  if (!getCart().length) {
    renderCart();
    return;
  }
  await loadProductCatalog();
  renderCart();
});

async function loadProductCatalog() {
  try {
    const products = await getProducts('data/products.json');
    products.forEach((p) => productMap.set(p.id, p));
  } catch (error) {
    console.error('Mahsulotlar yuklanmadi:', error);
  }
}

function renderCart() {
  const cart = getCart();
  const emptyEl = document.querySelector('[data-cart-empty]');
  const contentEl = document.querySelector('[data-cart-content]');
  const listEl = document.querySelector('[data-cart-list]');

  if (!emptyEl || !contentEl || !listEl) return;

  if (!cart.length) {
    emptyEl.hidden = false;
    contentEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  contentEl.hidden = false;
  listEl.innerHTML = '';

  let totalQty = 0;
  let subtotal = 0;

  cart.forEach((item, index) => {
    const product = productMap.get(item.productId);
    const title = product ? `${product.brand} ${product.name}` : 'Poyabzal';
    const slug = product ? product.slug : '';
    const colorObj = product?.colors.find((c) => c.name === item.color) || product?.colors[0];
    const imageSrc = colorObj?.images[0] || '';
    const unitPrice = product ? product.price : item.price;
    const lineTotal = unitPrice * item.qty;

    totalQty += item.qty;
    subtotal += lineTotal;

    const row = document.createElement('article');
    row.className = 'cart-item';
    row.innerHTML = `
      <a href="product.html?slug=${encodeURIComponent(slug)}" class="cart-item__media">
        <img src="${imageSrc}" alt="${title}" class="cart-item__img" loading="lazy" decoding="async">
      </a>
      <div class="cart-item__body">
        <div class="cart-item__top">
          <div>
            <a href="product.html?slug=${encodeURIComponent(slug)}" class="cart-item__title">${title}</a>
            <p class="cart-item__meta">Rang: ${item.color} · Oʻlcham: ${item.size}</p>
          </div>
          <span class="cart-item__price">${formatPrice(lineTotal)}</span>
        </div>

        <div class="cart-item__actions">
          <div class="qty-stepper" aria-label="Mahsulot soni">
            <button type="button" class="qty-stepper__btn" aria-label="Kamaytirish" data-qty-dec="${index}">−</button>
            <span class="qty-stepper__val">${item.qty}</span>
            <button type="button" class="qty-stepper__btn" aria-label="Koʻpaytirish" data-qty-inc="${index}">+</button>
          </div>

          <button type="button" class="btn btn--link text-small" data-remove-item="${index}">
            Oʻchirish
          </button>
        </div>
      </div>
    `;

    row.querySelector('[data-qty-dec]').addEventListener('click', () => {
      updateCartItemQty(index, -1);
      renderCart();
    });

    row.querySelector('[data-qty-inc]').addEventListener('click', () => {
      updateCartItemQty(index, 1);
      renderCart();
    });

    row.querySelector('[data-remove-item]').addEventListener('click', () => {
      removeCartItem(index);
      renderCart();
    });

    listEl.appendChild(row);
  });

  document.querySelector('[data-summary-count]').textContent = String(totalQty);
  document.querySelector('[data-summary-subtotal]').textContent = formatPrice(subtotal);
  document.querySelector('[data-summary-total]').textContent = formatPrice(subtotal);
}
