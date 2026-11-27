/* ==========================================================================
   Admin Dashboard JS — KPI ko'rsatkichlari, kam qolgan mahsulotlar va so'nggi buyurtmalar.
   ========================================================================== */

import { getProducts, getOrders, formatPrice, ORDER_STATUS_LABELS } from '../utils.js';
import { requireAdminAuth } from './common.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAdminAuth()) return;

  const orders = getOrders();
  let products = [];
  try {
    products = await getProducts('../data/products.json');
  } catch (err) {
    console.error(err);
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => (o.createdAt || '').startsWith(todayStr));
  const newOrders = orders.filter((o) => o.status === 'yangi');
  const totalSales = orders
    .filter((o) => o.status !== 'bekor qilindi')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  // Omborda kam qolgan mahsulotlar (barcha o'lchamlari jami <= 6 yoki biror o'lchami 1-2 ta)
  const lowStockProducts = products.filter((p) =>
    (p.sizes || []).some((s) => s.stock > 0 && s.stock <= 2)
  );

  setText('[data-stat-today]', String(todayOrders.length));
  setText('[data-stat-new]', String(newOrders.length));
  setText('[data-stat-sales]', formatPrice(totalSales));
  setText('[data-stat-low]', String(lowStockProducts.length));

  renderLowStock(lowStockProducts);
  renderRecentOrders(orders.slice(0, 5));
});

function setText(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.textContent = value;
}

function renderLowStock(products) {
  const tbody = document.querySelector('[data-low-stock-body]');
  if (!tbody) return;

  if (!products.length) {
    tbody.innerHTML = '<tr><td colspan="3" class="text-muted">Kam qolgan mahsulot yoʻq.</td></tr>';
    return;
  }

  tbody.innerHTML = products
    .map((p) => {
      const lowSizes = (p.sizes || [])
        .filter((s) => s.stock > 0 && s.stock <= 2)
        .map((s) => `${s.size} (${s.stock} ta)`)
        .join(', ');
      return `
        <tr>
          <td><a href="product-edit.html?id=${encodeURIComponent(p.id)}"><strong>${p.brand} ${p.name}</strong></a></td>
          <td>${lowSizes}</td>
          <td><a href="product-edit.html?id=${encodeURIComponent(p.id)}" class="btn btn--link">Tahrirlash</a></td>
        </tr>
      `;
    })
    .join('');
}

function renderRecentOrders(orders) {
  const tbody = document.querySelector('[data-recent-orders-body]');
  if (!tbody) return;

  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-muted">Hozircha buyurtmalar yoʻq.</td></tr>';
    return;
  }

  tbody.innerHTML = orders
    .map((o) => `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>${o.customer?.name || 'Mijoz'}</td>
        <td>${formatPrice(o.total || 0)}</td>
        <td><span class="status-pill">${ORDER_STATUS_LABELS[o.status] || o.status}</span></td>
      </tr>
    `)
    .join('');
}
