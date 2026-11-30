/* ==========================================================================
   Checkout JS — Buyurtma formasi validatsiyasi, hisob-kitob va saqlash.
   ========================================================================== */

import {
  clearCart,
  formatPrice,
  getCart,
  getProducts,
  saveOrder,
  validatePromoCode,
} from './utils.js';

const DELIVERY_FEE = 30000;
let productMap = new Map();
let subtotal = 0;
let appliedPromo = null;

document.addEventListener('DOMContentLoaded', async () => {
  await loadProducts();
  initCheckout();
});

async function loadProducts() {
  try {
    const products = await getProducts('data/products.json');
    products.forEach((p) => productMap.set(p.id, p));
  } catch (error) {
    console.error('Mahsulotlar yuklanmadi:', error);
  }
}

function initCheckout() {
  const cart = getCart();
  const emptyEl = document.querySelector('[data-checkout-empty]');
  const contentEl = document.querySelector('[data-checkout-content]');

  if (!cart.length) {
    if (emptyEl) emptyEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (contentEl) contentEl.hidden = false;

  renderMiniSummary(cart);
  bindDeliveryToggle();
  bindPromoCode();
  updateTotals();

  const form = document.querySelector('[data-checkout-form]');
  if (form) {
    form.addEventListener('submit', (e) => handleCheckoutSubmit(e, cart));
  }
}

function renderMiniSummary(cart) {
  const container = document.querySelector('[data-checkout-items]');
  if (!container) return;

  subtotal = 0;
  container.innerHTML = '';

  cart.forEach((item) => {
    const product = productMap.get(item.productId);
    const title = product ? `${product.brand} ${product.name}` : 'Poyabzal';
    const unitPrice = product ? product.price : item.price;
    const lineTotal = unitPrice * item.qty;
    subtotal += lineTotal;

    const row = document.createElement('div');
    row.className = 'checkout-mini-item';
    row.innerHTML = `
      <span>${title} (${item.size}) × ${item.qty}</span>
      <span>${formatPrice(lineTotal)}</span>
    `;
    container.appendChild(row);
  });

  document.querySelector('[data-checkout-subtotal]').textContent = formatPrice(subtotal);
}

function getSelectedDelivery() {
  const checked = document.querySelector('input[name="delivery"]:checked');
  return checked ? checked.value : 'kuryer';
}

function bindDeliveryToggle() {
  const addressField = document.querySelector('[data-address-field]');
  document.querySelectorAll('input[name="delivery"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const isCourier = getSelectedDelivery() === 'kuryer';
      if (addressField) addressField.hidden = !isCourier;
      updateTotals();
    });
  });
}

function bindPromoCode() {
  const input = document.querySelector('[data-promo-input]');
  const btn = document.querySelector('[data-promo-apply]');
  const msgEl = document.querySelector('[data-promo-msg]');
  if (!input || !btn || !msgEl) return;

  btn.addEventListener('click', () => {
    const res = validatePromoCode(input.value, subtotal);
    msgEl.hidden = false;
    if (!res.ok) {
      appliedPromo = null;
      msgEl.textContent = res.error;
      msgEl.style.color = 'var(--color-accent)';
      updateTotals();
      return;
    }

    appliedPromo = res;
    msgEl.textContent = `Qoʻllandi: ${res.label}`;
    msgEl.style.color = 'var(--color-success)';
    updateTotals();
  });
}

function updateTotals() {
  const deliveryMethod = getSelectedDelivery();
  const deliveryCost = deliveryMethod === 'kuryer' ? DELIVERY_FEE : 0;
  const discount = appliedPromo ? appliedPromo.discount : 0;
  const total = Math.max(0, subtotal - discount + deliveryCost);

  const promoRow = document.querySelector('[data-promo-row]');
  const promoCodeEl = document.querySelector('[data-promo-code-label]');
  const discountEl = document.querySelector('[data-checkout-discount]');

  if (promoRow && promoCodeEl && discountEl) {
    if (discount > 0 && appliedPromo) {
      promoRow.hidden = false;
      promoCodeEl.textContent = appliedPromo.code;
      discountEl.textContent = `−${formatPrice(discount)}`;
    } else {
      promoRow.hidden = true;
    }
  }

  document.querySelector('[data-checkout-delivery]').textContent =
    deliveryCost > 0 ? formatPrice(deliveryCost) : 'Bepul';
  document.querySelector('[data-checkout-total]').textContent = formatPrice(total);
}

function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  if (message) {
    inputEl.classList.add('input--error');
    inputEl.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    inputEl.classList.remove('input--error');
    inputEl.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

function handleCheckoutSubmit(event, cart) {
  event.preventDefault();

  const nameInput = document.getElementById('customer-name');
  const phoneInput = document.getElementById('customer-phone');
  const addressInput = document.getElementById('customer-address');

  const nameErr = document.querySelector('[data-error-name]');
  const phoneErr = document.querySelector('[data-error-phone]');
  const addressErr = document.querySelector('[data-error-address]');

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const address = addressInput.value.trim();
  const deliveryMethod = getSelectedDelivery();
  const paymentMethod =
    document.querySelector('input[name="payment"]:checked')?.value || 'naqd';

  let isValid = true;

  if (name.length < 2) {
    setFieldError(nameInput, nameErr, 'Ismingizni kiriting');
    isValid = false;
  } else {
    setFieldError(nameInput, nameErr, '');
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9) {
    setFieldError(phoneInput, phoneErr, 'Telefon raqamini toʻliq kiriting');
    isValid = false;
  } else {
    setFieldError(phoneInput, phoneErr, '');
  }

  if (deliveryMethod === 'kuryer' && address.length < 5) {
    setFieldError(addressInput, addressErr, 'Yetkazib berish manzilini kiriting');
    isValid = false;
  } else {
    setFieldError(addressInput, addressErr, '');
  }

  if (!isValid) return;

  const deliveryPrice = deliveryMethod === 'kuryer' ? DELIVERY_FEE : 0;
  const discount = appliedPromo ? appliedPromo.discount : 0;
  const order = saveOrder({
    customer: {
      name,
      phone,
      address: deliveryMethod === 'kuryer' ? address : 'Doʻkondan olib ketish',
    },
    items: cart,
    delivery: { method: deliveryMethod, price: deliveryPrice },
    payment: { method: paymentMethod },
    promoCode: appliedPromo ? appliedPromo.code : null,
    discount,
    total: Math.max(0, subtotal - discount + deliveryPrice),
  });

  clearCart();
  window.location.href = `order-success.html?id=${encodeURIComponent(order.id)}`;
}
