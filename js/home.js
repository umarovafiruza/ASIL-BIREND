/* ==========================================================================
   Home JS — Bosh sahifa uchun ma'lumotlarni yuklash va animatsiyalar.
   ========================================================================== */

import { createProductCard, getFavorites, getProducts, initScrollReveal } from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
  initScrollReveal();
  await loadHomeProducts();
});

/**
 * data/products.json faylidan mahsulotlarni o'qib, bo'limlarga joylaydi.
 */
async function loadHomeProducts() {
  const newGrid = document.querySelector('[data-new-products]');
  const popularGrid = document.querySelector('[data-popular-products]');
  if (!newGrid && !popularGrid) return;

  try {
    const products = await getProducts('data/products.json');
    const activeProducts = products.filter((item) => item.isActive);
    const favorites = getFavorites();

    if (newGrid) {
      const newItems = activeProducts.filter((p) => p.tags.includes('yangi')).slice(0, 4);
      newItems.forEach((product, idx) => {
        newGrid.appendChild(createProductCard(product, idx, favorites));
      });
    }

    if (popularGrid) {
      const popularItems = activeProducts.filter((p) => p.tags.includes('mashhur')).slice(0, 4);
      popularItems.forEach((product, idx) => {
        popularGrid.appendChild(createProductCard(product, idx, favorites));
      });
    }

    initScrollReveal();
  } catch (error) {
    console.error('Mahsulotlarni yuklashda xatolik:', error);
  }
}
