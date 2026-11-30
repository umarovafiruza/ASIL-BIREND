/* ==========================================================================
   Admin Customers JS — Buyurtmalar va ro'yxatdan o'tgan mijozlar ro'yxati.
   ========================================================================== */

import { getOrders, getRegisteredUsers, formatPrice } from '../utils.js';
import { requireAdminAuth } from './common.js';

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAdminAuth()) return;

  const searchInput = document.querySelector('[data-customer-search]');
  if (searchInput) {
    searchInput.addEventListener('input', renderCustomers);
  }
  renderCustomers();
});

function buildCustomersList() {
  const map = new Map();

  getRegisteredUsers().forEach((u) => {
    const key = (u.phone || u.id).replace(/\s+/g, '');
    map.set(key, {
      name: u.name || 'Mijoz',
      phone: u.phone || '—',
      email: u.email || '—',
      ordersCount: 0,
      totalSpent: 0,
      lastDate: u.createdAt ? u.createdAt.slice(0, 10) : '—',
    });
  });

  getOrders().forEach((o) => {
    const phone = o.customer?.phone || '';
    const key = phone.replace(/\s+/g, '') || o.customer?.name || o.id;
    const existing = map.get(key) || {
      name: o.customer?.name || 'Mijoz',
      phone: phone || '—',
      email: '—',
      ordersCount: 0,
      totalSpent: 0,
      lastDate: '—',
    };

    existing.ordersCount += 1;
    if (o.status !== 'bekor qilindi') {
      existing.totalSpent += Number(o.total) || 0;
    }
    if (o.createdAt) {
      const dateStr = o.createdAt.slice(0, 10);
      if (existing.lastDate === '—' || dateStr > existing.lastDate) {
        existing.lastDate = dateStr;
      }
    }
    map.set(key, existing);
  });

  return Array.from(map.values());
}

function renderCustomers() {
  const tbody = document.querySelector('[data-customers-body]');
  const searchInput = document.querySelector('[data-customer-search]');
  if (!tbody) return;

  const query = (searchInput?.value || '').trim().toLowerCase();
  const customers = buildCustomersList().filter(
    (c) =>
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query)
  );

  if (!customers.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-muted">Mijozlar topilmadi.</td></tr>';
    return;
  }

  tbody.innerHTML = customers
    .map(
      (c) => `
      <tr>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td>${escapeHtml(c.phone)}</td>
        <td>${c.ordersCount} ta</td>
        <td>${formatPrice(c.totalSpent)}</td>
        <td>${c.lastDate}</td>
      </tr>
    `
    )
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
