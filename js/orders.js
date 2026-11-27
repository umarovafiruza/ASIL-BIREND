/* ==========================================================================
   Orders JS — Mening buyurtmalarim sahifasi.
   ========================================================================== */

import { getOrders, getProducts, formatPrice, ORDER_STATUS_LABELS } from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
  const listEl = document.querySelector('[data-orders-list]');
  const emptyEl = document.querySelector('[data-orders-empty]');
  if (!listEl || !emptyEl) return;

  const orders = getOrders();
  if (!orders.length) {
    listEl.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  let productMap = {};
  try {
    const products = await getProducts('data/products.json');
    products.forEach((p) => {
      productMap[p.id] = p;
    });
  } catch (err) {
    console.error('Mahsulotlar yuklanmadi:', err);
  }

  listEl.hidden = false;
  emptyEl.hidden = true;
  listEl.innerHTML = '';

  orders.forEach((order) => {
    const card = document.createElement('article');
    card.className = 'order-card';

    const dateStr = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString('uz-UZ', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : '';

    const statusLabel = ORDER_STATUS_LABELS[order.status] || order.status || 'Yangi';
    const statusClass =
      order.status === 'yetkazildi'
        ? 'order-status--yetkazildi'
        : order.status === 'bekor qilindi'
          ? 'order-status--bekor'
          : '';

    const itemsHtml = (order.items || [])
      .map((item) => {
        const prod = productMap[item.productId];
        const title = prod ? `${prod.brand} ${prod.name}` : item.productId;
        const meta = [item.color, item.size ? `${item.size}-oʻlcham` : '']
          .filter(Boolean)
          .join(', ');
        return `
          <div class="order-card__item">
            <span>${title}${meta ? ` (${meta})` : ''} × ${item.qty}</span>
            <span>${formatPrice((item.price || 0) * (item.qty || 1))}</span>
          </div>
        `;
      })
      .join('');

    const deliveryText =
      order.delivery?.method === 'olib-ketish'
        ? 'Doʻkondan olib ketish'
        : 'Kuryer orqali';

    card.innerHTML = `
      <div class="order-card__top">
        <div class="order-card__meta">
          <span class="order-card__id">Buyurtma #${order.id}</span>
          <span class="text-small text-muted">${dateStr}</span>
        </div>
        <span class="order-status ${statusClass}">${statusLabel}</span>
      </div>
      <div class="order-card__items">${itemsHtml}</div>
      <div class="order-card__bottom">
        <span class="text-muted">Yetkazib berish: ${deliveryText}</span>
        <span class="order-card__total">Jami: ${formatPrice(order.total || 0)}</span>
      </div>
    `;

    listEl.appendChild(card);
  });
});
