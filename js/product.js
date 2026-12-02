/* ==========================================================================
   Product JS — Mahsulot sahifasi galereyasi, rang/o'lcham tanlash va savatga qo'shish.
   ========================================================================== */

import {
  CATEGORY_LABELS,
  addProductReview,
  addToCart,
  createProductCard,
  formatPrice,
  getFavorites,
  getProductReviews,
  getProducts,
  initScrollReveal,
  toggleFavorite,
} from './utils.js';

let currentProduct = null;
let selectedColorIndex = 0;
let selectedSize = '';
let feedbackTimer = null;

document.addEventListener('DOMContentLoaded', async () => {
  initSizeChartModal();
  await loadProductPage();
});

/**
 * URL dan ?slug=... ni o'qib, mahsulot ma'lumotlarini sahifaga chiqaradi.
 */
async function loadProductPage() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');

  try {
    const products = await getProducts('data/products.json');
    const activeProducts = products.filter((item) => item.isActive);

    currentProduct = slug
      ? activeProducts.find((item) => item.slug === slug)
      : activeProducts[0];

    if (!currentProduct) {
      showNotFound();
      return;
    }

    renderProductDetails(currentProduct);
    renderGallery(currentProduct.colors[selectedColorIndex]);
    renderColors(currentProduct.colors);
    renderSizes(currentProduct.sizes);
    bindActionButtons(currentProduct);
    renderReviews(currentProduct.id);
    renderRelatedProducts(activeProducts, currentProduct);
  } catch (error) {
    console.error('Mahsulot sahifasini yuklashda xatolik:', error);
    showNotFound();
  }
}

function showNotFound() {
  const layout = document.querySelector('[data-product-layout]');
  const mobileBar = document.querySelector('[data-mobile-buy-bar]');
  const notFound = document.querySelector('[data-not-found]');

  if (layout) layout.hidden = true;
  if (mobileBar) mobileBar.hidden = true;
  if (notFound) notFound.hidden = false;
}

/**
 * Mahsulotning asosiy matn va narx ma'lumotlarini to'ldiradi.
 */
function renderProductDetails(product) {
  const fullTitle = `${product.brand} ${product.name} — ASIL BRENT`;
  document.title = fullTitle;

  const descText = `${product.brand} ${product.name} — ${formatPrice(product.price)}. ${product.description || ''}`.trim();
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', descText);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', fullTitle);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', descText);
  const firstImg = product.colors?.[0]?.images?.[0];
  const ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage && firstImg) ogImage.setAttribute('content', firstImg);

  const catLabel = CATEGORY_LABELS[product.category] || product.category;
  const catLink = document.querySelector('[data-breadcrumb-cat]');
  const crumbName = document.querySelector('[data-breadcrumb-name]');

  if (catLink) {
    catLink.textContent = catLabel;
    catLink.href = `catalog.html?category=${encodeURIComponent(product.category)}`;
  }
  if (crumbName) crumbName.textContent = product.name;

  document.querySelector('[data-product-brand]').textContent = `${product.brand} · ${catLabel}`;
  document.querySelector('[data-product-name]').textContent = product.name;
  document.querySelector('[data-product-price]').textContent = formatPrice(product.price);
  document.querySelector('[data-product-desc]').textContent = product.description;

  const mobileName = document.querySelector('[data-mobile-bar-name]');
  const mobilePrice = document.querySelector('[data-mobile-bar-price]');
  if (mobileName) mobileName.textContent = `${product.brand} ${product.name}`;
  if (mobilePrice) mobilePrice.textContent = formatPrice(product.price);

  const oldPriceEl = document.querySelector('[data-product-old-price]');
  const saleTagEl = document.querySelector('[data-product-sale]');
  const hasDiscount = typeof product.oldPrice === 'number' && product.oldPrice > product.price;

  if (oldPriceEl && hasDiscount) {
    oldPriceEl.textContent = formatPrice(product.oldPrice);
    oldPriceEl.hidden = false;
  }
  if (saleTagEl && hasDiscount) {
    saleTagEl.hidden = false;
  }

  const specsList = document.querySelector('[data-product-specs]');
  if (specsList) {
    specsList.innerHTML = `
      <li>Brend: ${product.brand}</li>
      <li>Toifa: ${catLabel}</li>
      <li>Mavjud ranglar: ${product.colors.map((c) => c.name).join(', ')}</li>
    `;
  }
}

/**
 * Tanlangan rang rasmlaridan galereya va thumbnail'larni chizadi.
 */
function renderGallery(colorObj) {
  const track = document.querySelector('[data-gallery-track]');
  const thumbs = document.querySelector('[data-gallery-thumbs]');
  if (!track || !thumbs || !colorObj) return;

  const images = colorObj.images || [];

  track.innerHTML = images
    .map(
      (src, idx) => `
      <div class="gallery__slide">
        <img
          src="${src}"
          alt="${currentProduct.brand} ${currentProduct.name}, ${colorObj.name}, rasm ${idx + 1}"
          class="gallery__img"
          loading="${idx === 0 ? 'eager' : 'lazy'}"
          decoding="async"
        >
      </div>
    `
    )
    .join('');

  thumbs.innerHTML = images
    .map(
      (src, idx) => `
      <button
        type="button"
        class="gallery__thumb"
        aria-label="Rasm ${idx + 1}"
        aria-current="${idx === 0 ? 'true' : 'false'}"
        data-thumb-index="${idx}"
      >
        <img src="${src}" alt="" loading="lazy" decoding="async">
      </button>
    `
    )
    .join('');

  const thumbButtons = thumbs.querySelectorAll('[data-thumb-index]');
  thumbButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.thumbIndex);
      track.scrollTo({ left: track.clientWidth * idx, behavior: 'smooth' });
      setActiveThumb(thumbButtons, idx);
    });
  });

  // Mobilda surilganda (swipe) faol thumbnailni yangilash
  track.addEventListener(
    'scroll',
    () => {
      if (!track.clientWidth) return;
      const activeIdx = Math.round(track.scrollLeft / track.clientWidth);
      setActiveThumb(thumbButtons, activeIdx);
    },
    { passive: true }
  );
}

function setActiveThumb(buttons, activeIdx) {
  buttons.forEach((btn, idx) => {
    btn.setAttribute('aria-current', idx === activeIdx ? 'true' : 'false');
  });
}

/**
 * Rang tanlash tugmalarini chiqaradi.
 */
function renderColors(colors) {
  const container = document.querySelector('[data-color-swatches]');
  const label = document.querySelector('[data-selected-color]');
  if (!container || !colors.length) return;

  if (label) label.textContent = colors[selectedColorIndex].name;

  container.innerHTML = colors
    .map(
      (color, idx) => `
      <button
        type="button"
        class="swatch"
        aria-label="Rang: ${color.name}"
        aria-pressed="${idx === selectedColorIndex}"
        data-color-index="${idx}"
      >
        <span class="swatch__fill" style="background-color: ${color.hex};"></span>
      </button>
    `
    )
    .join('');

  container.querySelectorAll('[data-color-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedColorIndex = Number(btn.dataset.colorIndex);
      if (label) label.textContent = colors[selectedColorIndex].name;

      container.querySelectorAll('[data-color-index]').forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === selectedColorIndex));
      });

      renderGallery(colors[selectedColorIndex]);
    });
  });
}

/**
 * O'lcham tanlash tarmog'ini chiqaradi (omborda yo'q o'lchamlar o'chiriladi).
 */
function renderSizes(sizes) {
  const grid = document.querySelector('[data-size-grid]');
  const errorEl = document.querySelector('[data-size-error]');
  if (!grid) return;

  grid.innerHTML = sizes
    .map(
      (item) => `
      <button
        type="button"
        class="size-btn"
        data-size="${item.size}"
        aria-pressed="false"
        ${item.stock <= 0 ? 'disabled aria-disabled="true"' : ''}
      >
        ${item.size}
      </button>
    `
    )
    .join('');

  const sizeButtons = grid.querySelectorAll('[data-size]');
  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSize = btn.dataset.size;
      sizeButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.size === selectedSize));
      });
      if (errorEl) errorEl.hidden = true;
    });
  });
}

/**
 * "Savatga qo'shish" va "Sevimli" tugmalarini ulaydi.
 */
function bindActionButtons(product) {
  const addButtons = document.querySelectorAll('[data-add-to-cart]');
  const sizeSection = document.querySelector('[data-size-section]');
  const sizeError = document.querySelector('[data-size-error]');
  const feedbackEl = document.querySelector('[data-cart-feedback]');
  const favBtn = document.querySelector('[data-fav-toggle]');

  if (favBtn) {
    const isFav = getFavorites().includes(product.id);
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.addEventListener('click', () => toggleFavorite(product.id, favBtn));
  }

  addButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selectedSize) {
        if (sizeError) sizeError.hidden = false;
        if (sizeSection) {
          sizeSection.classList.remove('is-shake');
          void sizeSection.offsetWidth; // Animatsiyani qayta ishga tushirish
          sizeSection.classList.add('is-shake');
          sizeSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const colorName = product.colors[selectedColorIndex]?.name || '';
      addToCart({
        productId: product.id,
        color: colorName,
        size: selectedSize,
        qty: 1,
        price: product.price,
      });

      if (feedbackEl) {
        feedbackEl.hidden = false;
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => {
          feedbackEl.hidden = true;
        }, 3000);
      }
    });
  });
}

/**
 * O'lchamlar jadvali modalini boshqaradi.
 */
function initSizeChartModal() {
  const openBtn = document.querySelector('[data-size-chart-open]');
  const closeBtn = document.querySelector('[data-size-chart-close]');
  const modal = document.querySelector('[data-size-modal]');

  if (!openBtn || !closeBtn || !modal) return;

  function openModal() {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    openBtn.focus();
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

/**
 * O'xshash mahsulotlar qatorini chiqaradi.
 */
function renderRelatedProducts(allProducts, current) {
  const section = document.querySelector('[data-related-section]');
  const grid = document.querySelector('[data-related-grid]');
  if (!section || !grid) return;

  const sameCategory = allProducts.filter(
    (p) => p.id !== current.id && p.category === current.category
  );
  const others = allProducts.filter(
    (p) => p.id !== current.id && p.category !== current.category
  );

  const related = [...sameCategory, ...others].slice(0, 4);
  if (!related.length) return;

  section.hidden = false;
  const favorites = getFavorites();
  related.forEach((product, idx) => {
    grid.appendChild(createProductCard(product, idx, favorites));
  });

  initScrollReveal();
}

/**
 * Mahsulot sharhlari va baholarini chizadi hamda yangi sharh formasini bog'laydi.
 */
function renderReviews(productId) {
  const section = document.querySelector('[data-reviews-section]');
  const listEl = document.querySelector('[data-reviews-list]');
  const summaryEl = document.querySelector('[data-reviews-summary]');
  const form = document.querySelector('[data-review-form]');

  if (!section || !listEl || !summaryEl) return;
  section.hidden = false;

  function drawList(reviews) {
    listEl.innerHTML = '';
    if (!reviews.length) {
      summaryEl.textContent = 'Hozircha sharhlar yoʻq. Birinchi boʻlib fikr bildiring.';
      listEl.innerHTML = '<p class="text-small text-muted">Sharhlar mavjud emas.</p>';
      return;
    }

    const avg = (
      reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length
    ).toFixed(1);
    summaryEl.textContent = `Oʻrtacha baho: ${avg} / 5 (${reviews.length} ta sharh)`;

    reviews.forEach((rev) => {
      const card = document.createElement('article');
      card.className = 'review-card';
      card.innerHTML = `
        <div class="review-card__top">
          <strong>${escapeHtml(rev.author)}</strong>
          <span class="review-card__rating">${rev.rating} / 5</span>
        </div>
        <p class="text-small">${escapeHtml(rev.text)}</p>
        <span class="text-small text-muted">${rev.createdAt || ''}</span>
      `;
      listEl.appendChild(card);
    });
  }

  drawList(getProductReviews(productId));

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = form.author.value.trim();
      const rating = form.rating.value;
      const text = form.text.value.trim();
      if (author.length < 2 || text.length < 3) return;

      const updated = addProductReview(productId, { author, rating, text });
      form.reset();
      drawList(updated);
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
