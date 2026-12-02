/* ==========================================================================
   Catalog JS — Katalog filtrlari, saralash, qidiruv va URL holatini saqlash.
   ========================================================================== */

import {
  CATEGORY_LABELS,
  createProductCard,
  formatPrice,
  getFavorites,
  getProducts,
  initScrollReveal,
} from './utils.js';

const PAGE_SIZE = 24;
let allProducts = [];
let lastFiltered = [];
let visibleCount = PAGE_SIZE;

const state = {
  category: '',
  tags: [],
  size: '',
  color: '',
  minPrice: '',
  maxPrice: '',
  brands: [],
  q: '',
  sort: 'yangi',
};

document.addEventListener('DOMContentLoaded', async () => {
  readStateFromUrl();
  initFilterDrawer();
  await loadCatalog();
});

/**
 * URL parametrlaridan (?category=..., ?tag=..., ?q=...) boshlang'ich holatni o'qiydi.
 */
function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  state.category = params.get('category') || '';
  state.tags = params.getAll('tag').filter(Boolean);
  state.size = params.get('size') || '';
  state.color = params.get('color') || '';
  state.minPrice = params.get('minPrice') || '';
  state.maxPrice = params.get('maxPrice') || '';
  state.brands = params.getAll('brand').filter(Boolean);
  state.q = (params.get('q') || '').trim();
  state.sort = params.get('sort') || 'yangi';
}

/**
 * Joriy filtrlarni URL manziliga yozadi (sahifa yangilanganda saqlanishi uchun).
 */
function syncStateToUrl() {
  const params = new URLSearchParams();
  if (state.category) params.set('category', state.category);
  state.tags.forEach((t) => params.append('tag', t));
  if (state.size) params.set('size', state.size);
  if (state.color) params.set('color', state.color);
  if (state.minPrice) params.set('minPrice', state.minPrice);
  if (state.maxPrice) params.set('maxPrice', state.maxPrice);
  state.brands.forEach((b) => params.append('brand', b));
  if (state.q) params.set('q', state.q);
  if (state.sort && state.sort !== 'yangi') params.set('sort', state.sort);

  const query = params.toString();
  const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', newUrl);
}

/**
 * Mahsulotlarni yuklaydi va filtrlarni ishga tushiradi.
 */
async function loadCatalog() {
  try {
    const products = await getProducts('data/products.json');
    allProducts = products.filter((item) => item.isActive);

    renderBrandFilters();
    syncControlsToState();
    bindFilterEvents();
    applyFiltersAndRender();
  } catch (error) {
    console.error('Katalogni yuklashda xatolik:', error);
    const grid = document.querySelector('[data-catalog-grid]');
    if (grid) grid.innerHTML = '';
  }
}

/**
 * Mavjud brendlardan checkbox ro'yxatini yaratadi.
 */
function renderBrandFilters() {
  const container = document.querySelector('[data-brand-filters]');
  if (!container) return;

  const brands = [...new Set(allProducts.map((p) => p.brand))].sort();
  container.innerHTML = brands
    .map(
      (brand) => `
      <label class="filter-check">
        <input type="checkbox" value="${brand}" data-brand-checkbox>
        <span>${brand}</span>
      </label>
    `
    )
    .join('');
}

/**
 * HTML boshqaruv elementlarini state qiymatlari bilan moslashtiradi.
 */
function syncControlsToState() {
  // Toifa radio
  document.querySelectorAll('input[name="category"]').forEach((radio) => {
    radio.checked = radio.value === state.category;
  });

  // Teglar (Yangi / Sale)
  document.querySelectorAll('[data-filter-tag]').forEach((cb) => {
    cb.checked = state.tags.includes(cb.value);
  });

  // O'lcham tugmalari
  document.querySelectorAll('[data-size]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.size === state.size));
  });

  // Rang tugmalari
  document.querySelectorAll('[data-color]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === state.color));
  });

  // Narx
  const minInput = document.querySelector('[data-min-price]');
  const maxInput = document.querySelector('[data-max-price]');
  if (minInput) minInput.value = state.minPrice;
  if (maxInput) maxInput.value = state.maxPrice;

  // Brendlar
  document.querySelectorAll('[data-brand-checkbox]').forEach((cb) => {
    cb.checked = state.brands.includes(cb.value);
  });

  // Saralash va qidiruv
  const sortSelect = document.querySelector('[data-sort-select]');
  if (sortSelect) sortSelect.value = state.sort;

  document.querySelectorAll('[data-search-input]').forEach((input) => {
    input.value = state.q;
  });
}

/**
 * Barcha filtr, saralash va qidiruv hodisalarini ulaydi.
 */
function bindFilterEvents() {
  // Toifa
  document.querySelectorAll('input[name="category"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      state.category = e.target.value;
      updateCatalog();
    });
  });

  // Teglar
  document.querySelectorAll('[data-filter-tag]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state.tags = [...document.querySelectorAll('[data-filter-tag]:checked')].map((el) => el.value);
      updateCatalog();
    });
  });

  // O'lcham (qayta bosilsa bekor bo'ladi)
  document.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.size = state.size === btn.dataset.size ? '' : btn.dataset.size;
      syncControlsToState();
      updateCatalog();
    });
  });

  // Rang (qayta bosilsa bekor bo'ladi)
  document.querySelectorAll('[data-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.color = state.color === btn.dataset.color ? '' : btn.dataset.color;
      syncControlsToState();
      updateCatalog();
    });
  });

  // Narx oralig'i
  const minInput = document.querySelector('[data-min-price]');
  const maxInput = document.querySelector('[data-max-price]');
  [minInput, maxInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      state.minPrice = minInput ? minInput.value.trim() : '';
      state.maxPrice = maxInput ? maxInput.value.trim() : '';
      updateCatalog();
    });
  });

  // Brendlar
  document.querySelectorAll('[data-brand-checkbox]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state.brands = [...document.querySelectorAll('[data-brand-checkbox]:checked')].map((el) => el.value);
      updateCatalog();
    });
  });

  // Saralash
  const sortSelect = document.querySelector('[data-sort-select]');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      updateCatalog();
    });
  }

  // Qidiruv formalari (sahifa ichida tezkor filtrlash)
  document.querySelectorAll('[data-search-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('[data-search-input]');
      state.q = input ? input.value.trim() : '';
      syncControlsToState();
      updateCatalog();
    });
  });

  // Barcha filtrlarni tozalash tugmalari
  document.querySelectorAll('[data-clear-all]').forEach((btn) => {
    btn.addEventListener('click', clearAllFilters);
  });
}

function clearAllFilters() {
  state.category = '';
  state.tags = [];
  state.size = '';
  state.color = '';
  state.minPrice = '';
  state.maxPrice = '';
  state.brands = [];
  state.q = '';
  syncControlsToState();
  updateCatalog();
}

function updateCatalog() {
  syncStateToUrl();
  applyFiltersAndRender();
}

/**
 * Mahsulotlarni filtrlaydi, saralaydi va sahifaga chiqaradi.
 */
function applyFiltersAndRender() {
  const minPriceNum = state.minPrice ? Number(state.minPrice) : null;
  const maxPriceNum = state.maxPrice ? Number(state.maxPrice) : null;
  const queryLower = state.q.toLowerCase();

  let filtered = allProducts.filter((product) => {
    if (state.category && product.category !== state.category) return false;
    if (state.tags.length && !state.tags.every((t) => product.tags.includes(t))) return false;

    if (state.size) {
      const hasSize = product.sizes.some((s) => s.size === state.size && s.stock > 0);
      if (!hasSize) return false;
    }

    if (state.color) {
      const colorLower = state.color.toLowerCase();
      const hasColor = product.colors.some((c) => c.name.toLowerCase().includes(colorLower));
      if (!hasColor) return false;
    }

    if (minPriceNum !== null && product.price < minPriceNum) return false;
    if (maxPriceNum !== null && product.price > maxPriceNum) return false;

    if (state.brands.length && !state.brands.includes(product.brand)) return false;

    if (queryLower) {
      const matchesName = product.name.toLowerCase().includes(queryLower);
      const matchesBrand = product.brand.toLowerCase().includes(queryLower);
      if (!matchesName && !matchesBrand) return false;
    }

    return true;
  });

  // Saralash
  filtered = [...filtered].sort((a, b) => {
    if (state.sort === 'price-asc') return a.price - b.price;
    if (state.sort === 'price-desc') return b.price - a.price;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  lastFiltered = filtered;
  visibleCount = PAGE_SIZE;
  updateHeaderTitle(filtered.length);
  renderActiveFilterChips();
  renderProducts(filtered);
}

/**
 * Sarlavha, breadcrumb va natijalar sonini yangilaydi.
 */
function updateHeaderTitle(count) {
  const titleEl = document.querySelector('[data-catalog-title]');
  const breadcrumbEl = document.querySelector('[data-breadcrumb-title]');
  const countEl = document.querySelector('[data-result-count]');

  let title = 'Barcha poyabzallar';
  if (state.q) {
    title = `"${state.q}" boʻyicha natijalar`;
  } else if (state.category && CATEGORY_LABELS[state.category]) {
    title = CATEGORY_LABELS[state.category];
  } else if (state.tags.includes('sale')) {
    title = 'Chegirmadagi modellar';
  } else if (state.tags.includes('yangi')) {
    title = 'Yangi kelganlar';
  }

  if (titleEl) titleEl.textContent = title;
  if (breadcrumbEl) breadcrumbEl.textContent = title;
  if (countEl) countEl.textContent = `${count} ta model`;
}

/**
 * Faol filtrlar chiplarini va "Tozalash" tugmasini chiqaradi.
 */
function renderActiveFilterChips() {
  const container = document.querySelector('[data-active-filters]');
  if (!container) return;

  const chips = [];

  if (state.category) {
    chips.push({
      label: CATEGORY_LABELS[state.category] || state.category,
      onRemove: () => {
        state.category = '';
      },
    });
  }

  state.tags.forEach((tag) => {
    chips.push({
      label: tag === 'sale' ? 'Sale' : 'Yangi',
      onRemove: () => {
        state.tags = state.tags.filter((t) => t !== tag);
      },
    });
  });

  if (state.size) {
    chips.push({
      label: `Oʻlcham: ${state.size}`,
      onRemove: () => {
        state.size = '';
      },
    });
  }

  if (state.color) {
    chips.push({
      label: `Rang: ${state.color}`,
      onRemove: () => {
        state.color = '';
      },
    });
  }

  if (state.minPrice) {
    chips.push({
      label: `Dan: ${formatPrice(state.minPrice)}`,
      onRemove: () => {
        state.minPrice = '';
      },
    });
  }

  if (state.maxPrice) {
    chips.push({
      label: `Gacha: ${formatPrice(state.maxPrice)}`,
      onRemove: () => {
        state.maxPrice = '';
      },
    });
  }

  state.brands.forEach((brand) => {
    chips.push({
      label: brand,
      onRemove: () => {
        state.brands = state.brands.filter((b) => b !== brand);
      },
    });
  });

  if (state.q) {
    chips.push({
      label: `Qidiruv: ${state.q}`,
      onRemove: () => {
        state.q = '';
      },
    });
  }

  container.innerHTML = '';

  if (!chips.length) {
    container.hidden = true;
    return;
  }

  container.hidden = false;

  chips.forEach((chip) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-tag';
    btn.innerHTML = `<span>${chip.label}</span><span aria-hidden="true">×</span>`;
    btn.setAttribute('aria-label', `${chip.label} filtrini olib tashlash`);
    btn.addEventListener('click', () => {
      chip.onRemove();
      syncControlsToState();
      updateCatalog();
    });
    container.appendChild(btn);
  });

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'btn btn--link';
  clearBtn.textContent = 'Tozalash';
  clearBtn.addEventListener('click', clearAllFilters);
  container.appendChild(clearBtn);
}

/**
 * Filtrlangan mahsulotlar tarmog'ini yoki bo'sh holatni chizadi.
 */
function renderProducts(products) {
  const grid = document.querySelector('[data-catalog-grid]');
  const emptyState = document.querySelector('[data-empty-state]');
  if (!grid || !emptyState) return;

  grid.innerHTML = '';

  if (!products.length) {
    grid.hidden = true;
    emptyState.hidden = false;
    const loadWrap = document.querySelector('[data-load-more-wrap]');
    if (loadWrap) loadWrap.hidden = true;
    return;
  }

  grid.hidden = false;
  emptyState.hidden = true;

  const slice = products.slice(0, visibleCount);
  const favorites = getFavorites();
  slice.forEach((product, idx) => {
    grid.appendChild(createProductCard(product, idx, favorites));
  });

  const loadWrap = document.querySelector('[data-load-more-wrap]');
  const loadBtn = document.querySelector('[data-load-more-btn]');
  if (loadWrap && loadBtn) {
    const remaining = products.length - slice.length;
    loadWrap.hidden = remaining <= 0;
    if (remaining > 0) {
      loadBtn.textContent = `Yana koʻrsatish (${remaining} ta qoldi)`;
      loadBtn.onclick = () => {
        visibleCount += PAGE_SIZE;
        renderProducts(lastFiltered);
      };
    }
  }

  initScrollReveal();
}

/**
 * Mobilda filtrlar panelini ochish va yopish.
 */
function initFilterDrawer() {
  const openBtn = document.querySelector('[data-filter-open]');
  const closeBtns = document.querySelectorAll('[data-filter-close]');
  const panel = document.querySelector('[data-filter-panel]');

  if (!openBtn || !panel) return;

  function openDrawer() {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    panel.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    const onEnd = () => {
      panel.hidden = true;
      panel.removeEventListener('transitionend', onEnd);
    };
    panel.addEventListener('transitionend', onEnd);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.hidden = true;
    }
  }

  openBtn.addEventListener('click', openDrawer);
  closeBtns.forEach((btn) => btn.addEventListener('click', closeDrawer));
}
