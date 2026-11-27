/* ==========================================================================
   Favorites JS — Sevimlilar sahifasi mantiqi.
   ========================================================================== */

import {
  getFavorites,
  getProducts,
  createProductCard,
  initScrollReveal,
} from './utils.js';

let allProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  try {
    allProducts = await getProducts('data/products.json');
    renderFavorites();
  } catch (err) {
    console.error('Mahsulotlarni yuklashda xato:', err);
  }
});

function renderFavorites() {
  const gridEl = document.querySelector('[data-favorites-grid]');
  const emptyEl = document.querySelector('[data-favorites-empty]');
  const countEl = document.querySelector('[data-favorites-count]');

  if (!gridEl || !emptyEl) return;

  const favIds = getFavorites();
  const favProducts = allProducts.filter(
    (p) => p.isActive !== false && favIds.includes(p.id)
  );

  if (countEl) {
    countEl.textContent = `${favProducts.length} ta mahsulot`;
  }

  gridEl.innerHTML = '';

  if (favProducts.length === 0) {
    gridEl.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  gridEl.hidden = false;
  emptyEl.hidden = true;

  favProducts.forEach((product, idx) => {
    const card = createProductCard(product, idx, favIds);
    // Sevimlilardan olib tashlanganda sahifadan darhol yo'qoladi
    const favBtn = card.querySelector('[data-fav-id]');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        renderFavorites();
      });
    }
    gridEl.appendChild(card);
  });

  initScrollReveal();
}
