/* ==========================================================================
   Admin Orders JS — Buyurtmalar ro'yxati, tafsiloti va holatini o'zgartirish.
   ========================================================================== */

import {
  getOrders,
  getProducts,
  updateOrderStatus,
  formatPrice,
  ORDER_STATUS_LABELS,
} from '../utils.js';
import { requireAdminAuth } from './common.js';

let productMap = {};

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAdminAuth()) return;

  try {
    const products = await getProducts('../data/products.json');
    products.forEach((p) => {
      productMap[p.id] = p;
    });
  } catch (err) {
    console.error(err);
  }

  const filterSelect = document.querySelector('[data-order-status-filter]');
  if (filterSelect) {
    filterSelect.addEventListener('change', renderOrdersTable);
  }

  renderOrdersTable();
});

function renderOrdersTable() {
  const tbody = document.querySelector('[data-orders-body]');
  const filterSelect = document.querySelector('[data-order-status-filter]');
  const detailSection = document.querySelector('[data-order-detail]');
  if (!tbody) return;

  const statusFilter = filterSelect?.value || '';
  const orders = getOrders().filter((o) => !statusFilter || o.status === statusFilter);

  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-muted">Buyurtmalar topilmadi.</td></tr>';
    if (detailSection) detailSection.hidden = true;
    return;
  }

  tbody.innerHTML = '';

  orders.forEach((order) => {
    const dateStr = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString('uz-UZ')
      : '—';

    const statusOptions = Object.entries(ORDER_STATUS_LABELS)
      .map(
        ([val, label]) =>
          `<option value="${val}" ${order.status === val ? 'selected' : ''}>${label}</option>`
      )
      .join('');

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>#${order.id}</strong></td>
      <td>
        <div>${order.customer?.name || 'Mijoz'}</div>
        <div class="text-small text-muted">${order.customer?.phone || ''}</div>
      </td>
      <td>${dateStr}</td>
      <td>${formatPrice(order.total || 0)}</td>
      <td>
        <select class="admin-select" aria-label="Buyurtma holati" data-status-select="${order.id}">
          ${statusOptions}
        </select>
      </td>
      <td>
        <button type="button" class="btn btn--link" data-view-order="${order.id}">Tafsilot</button>
      </td>
    `;

    tr.querySelector('[data-status-select]').addEventListener('change', (e) => {
      updateOrderStatus(order.id, e.target.value);
      renderOrdersTable();
    });

    tr.querySelector('[data-view-order]').addEventListener('click', () => {
      showOrderDetail(order);
    });

    tbody.appendChild(tr);
  });
}

function showOrderDetail(order) {
  const detailSection = document.querySelector('[data-order-detail]');
  const detailBody = document.querySelector('[data-order-detail-body]');
  if (!detailSection || !detailBody) return;

  const itemsHtml = (order.items || [])
    .map((item) => {
      const prod = productMap[item.productId];
      const title = prod ? `${prod.brand} ${prod.name}` : item.productId;
      return `<li>${title} (${item.color || ''}, ${item.size || ''}-oʻlcham) × ${item.qty} — ${formatPrice((item.price || 0) * (item.qty || 1))}</li>`;
    })
    .join('');

  detailBody.innerHTML = `
    <div class="order-detail-box">
      <h3>Buyurtma #${order.id}</h3>
      <p><strong>Mijoz:</strong> ${order.customer?.name || ''} (${order.customer?.phone || ''})</p>
      <p><strong>Manzil:</strong> ${order.customer?.address || 'Doʻkondan olib ketish'}</p>
      <p><strong>Toʻlov:</strong> ${order.payment?.method || 'naqd'}</p>
      <p><strong>Mahsulotlar:</strong></p>
      <ul>${itemsHtml}</ul>
      <p><strong>Jami:</strong> ${formatPrice(order.total || 0)}</p>
    </div>
  `;

  detailSection.hidden = false;
  detailSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
