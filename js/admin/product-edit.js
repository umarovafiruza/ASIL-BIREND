/* ==========================================================================
   Admin Product Edit JS — Yangi mahsulot qo'shish va mavjudini tahrirlash.
   ========================================================================== */

import { getProducts, saveProducts } from '../utils.js';
import { requireAdminAuth } from './common.js';

const SIZES_LIST = ['39', '40', '41', '42', '43', '44', '45'];

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAdminAuth()) return;

  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');

  let allProducts = [];
  try {
    allProducts = await getProducts('../data/products.json');
  } catch (err) {
    console.error(err);
  }

  const existing = editId ? allProducts.find((p) => p.id === editId) : null;
  const heading = document.querySelector('[data-edit-heading]');
  const form = document.querySelector('[data-product-form]');
  const sizesContainer = document.querySelector('[data-sizes-inputs]');

  if (heading && existing) {
    heading.textContent = `Tahrirlash: ${existing.brand} ${existing.name}`;
  }

  // O'lchamlar va ombor soni maydonlarini chizish
  if (sizesContainer) {
    sizesContainer.innerHTML = SIZES_LIST.map((size) => {
      const found = existing?.sizes?.find((s) => String(s.size) === size);
      const stockVal = found ? found.stock : existing ? 0 : 5;
      return `
        <div class="size-stock-box">
          <label for="size-${size}" class="text-small"><strong>${size}-oʻlcham</strong></label>
          <input id="size-${size}" name="size_${size}" type="number" min="0" value="${stockVal}">
        </div>
      `;
    }).join('');
  }

  // Mavjud mahsulot maydonlarini to'ldirish
  if (form && existing) {
    form.name.value = existing.name || '';
    form.brand.value = existing.brand || '';
    form.category.value = existing.category || 'krossovka';
    form.price.value = existing.price || '';
    form.oldPrice.value = existing.oldPrice || '';
    form.description.value = existing.description || '';
    form.colorName.value = existing.colors?.[0]?.name || 'Qora';
    form.colorHex.value = existing.colors?.[0]?.hex || '#1A1A1A';
    form.imageUrl.value = existing.colors?.[0]?.images?.[0] || 'assets/images/shoe-sneaker-white.jpg';
    form.isActive.checked = existing.isActive !== false;

    const tags = existing.tags || [];
    form.tagYangi.checked = tags.includes('yangi');
    form.tagMashhur.checked = tags.includes('mashhur');
    form.tagSale.checked = tags.includes('sale');
  }

  // Tayyor rasm tanlanganda inputga yozish
  const presetSelect = document.querySelector('[data-image-preset]');
  if (presetSelect && form) {
    presetSelect.addEventListener('change', () => {
      if (presetSelect.value) {
        form.imageUrl.value = presetSelect.value;
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.name.value.trim();
      const brand = form.brand.value.trim();
      const price = Number(form.price.value);
      const oldPriceRaw = form.oldPrice.value.trim();
      const oldPrice = oldPriceRaw ? Number(oldPriceRaw) : null;

      if (!name || !brand || !price || price <= 0) return;

      const sizes = SIZES_LIST.map((size) => ({
        size,
        stock: Math.max(0, Number(form[`size_${size}`]?.value || 0)),
      }));

      const tags = [];
      if (form.tagYangi.checked) tags.push('yangi');
      if (form.tagMashhur.checked) tags.push('mashhur');
      if (form.tagSale.checked || (oldPrice && oldPrice > price)) {
        if (!tags.includes('sale')) tags.push('sale');
      }

      const colorObj = {
        name: form.colorName.value.trim() || 'Asosiy rang',
        hex: form.colorHex.value.trim() || '#1A1A1A',
        images: [form.imageUrl.value.trim() || 'assets/images/shoe-sneaker-white.jpg'],
      };

      if (existing) {
        existing.name = name;
        existing.brand = brand;
        existing.category = form.category.value;
        existing.price = price;
        existing.oldPrice = oldPrice;
        existing.description = form.description.value.trim();
        existing.isActive = form.isActive.checked;
        existing.tags = tags;
        existing.sizes = sizes;
        if (existing.colors?.length) {
          existing.colors[0] = colorObj;
        } else {
          existing.colors = [colorObj];
        }
      } else {
        const nextNum = String(allProducts.length + 1).padStart(3, '0');
        const slugBase = `${brand}-${name}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

        allProducts.unshift({
          id: `p_${nextNum}_${Date.now().toString().slice(-3)}`,
          slug: `${slugBase}-${Date.now().toString().slice(-3)}`,
          name,
          brand,
          category: form.category.value,
          price,
          oldPrice,
          description: form.description.value.trim(),
          colors: [colorObj],
          sizes,
          tags,
          isActive: form.isActive.checked,
          createdAt: new Date().toISOString().slice(0, 10),
        });
      }

      saveProducts(allProducts);
      window.location.href = 'products.html';
    });
  }
});
