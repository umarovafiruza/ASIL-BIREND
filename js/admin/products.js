/* ==========================================================================
   Admin Products JS — Mahsulotlar ro'yxati, qidirish, faol/nofaol va o'chirish.
   ========================================================================== */

import { getProducts, saveProducts, formatPrice, CATEGORY_LABELS } from '../utils.js';
import { requireAdminAuth, resolveAdminImg } from './common.js';

let allProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAdminAuth()) return;

  try {
    allProducts = await getProducts('../data/products.json');
  } catch (err) {
    console.error(err);
  }

  const searchInput = document.querySelector('[data-admin-search]');
  const categorySelect = document.querySelector('[data-admin-category]');

  if (searchInput) searchInput.addEventListener('input', renderTable);
  if (categorySelect) categorySelect.addEventListener('change', renderTable);

  renderTable();
});

function renderTable() {
  const tbody = document.querySelector('[data-products-body]');
  const searchInput = document.querySelector('[data-admin-search]');
  const categorySelect = document.querySelector('[data-admin-category]');
  if (!tbody) return;

  const query = (searchInput?.value || '').trim().toLowerCase();
  const cat = categorySelect?.value || '';

  const filtered = allProducts.filter((p) => {
    const matchesCat = !cat || p.category === cat;
    const matchesQuery =
      !query ||
      `${p.brand} ${p.name}`.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-muted">Mahsulot topilmadi.</td></tr>';
    return;
  }

  tbody.innerHTML = '';

  filtered.forEach((p) => {
    const imgPath = resolveAdminImg(p.colors?.[0]?.images?.[0] || '');
    const totalStock = (p.sizes || []).reduce((sum, s) => sum + (Number(s.stock) || 0), 0);
    const isActive = p.isActive !== false;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="table-actions">
          ${imgPath ? `<img src="${imgPath}" alt="${p.name}" class="table-thumb">` : ''}
          <div>
            <strong>${p.brand} ${p.name}</strong>
            <div class="text-small text-muted">${p.id}</div>
          </div>
        </div>
      </td>
      <td>${CATEGORY_LABELS[p.category] || p.category}</td>
      <td>${formatPrice(p.price)}</td>
      <td>${totalStock} dona</td>
      <td>
        <span class="status-pill ${isActive ? 'status-pill--active' : 'status-pill--inactive'}">
          ${isActive ? 'Faol' : 'Nofaol'}
        </span>
      </td>
      <td>
        <div class="table-actions">
          <a href="product-edit.html?id=${encodeURIComponent(p.id)}" class="btn btn--link">Tahrirlash</a>
          <button type="button" class="btn btn--link" data-toggle-active="${p.id}">
            ${isActive ? 'Nofaol qilish' : 'Faollashtirish'}
          </button>
          <button type="button" class="btn btn--link text-accent" data-delete-id="${p.id}">Oʻchirish</button>
        </div>
      </td>
    `;

    tr.querySelector('[data-toggle-active]').addEventListener('click', () => {
      p.isActive = !isActive;
      saveProducts(allProducts);
      renderTable();
    });

    tr.querySelector('[data-delete-id]').addEventListener('click', () => {
      allProducts = allProducts.filter((item) => item.id !== p.id);
      saveProducts(allProducts);
      renderTable();
    });

    tbody.appendChild(tr);
  });
}
