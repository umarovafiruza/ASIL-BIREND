/* ==========================================================================
   Main JS — Barcha sahifalarda ishlaydigan umumiy skriptlar:
   1. Mobil menyu (ochish / yopish)
   2. Mobil qidiruv paneli
   3. Sticky header (pastga skrollda yashirinadi, yuqoriga skrollda qaytadi)
   ========================================================================== */

import { updateCartBadge, getCurrentUser } from './utils.js';
import { initLanguageSwitcher } from './i18n.js';

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initMobileSearch();
  initStickyHeader();
  updateCartBadge();
  syncAuthLinks();
  initLanguageSwitcher();
});

/**
 * Foydalanuvchi tizimga kirgan bo'lsa, header va mobil menyudagi "Kirish" havolasini "Profil"ga o'zgartiradi.
 */
function syncAuthLinks() {
  const user = getCurrentUser();
  const authLinks = document.querySelectorAll('[data-auth-link]');
  authLinks.forEach((link) => {
    if (user) {
      link.href = 'profile.html';
      if (link.dataset.authLabel !== undefined) {
        link.textContent = 'Profil';
      } else {
        link.setAttribute('aria-label', 'Profil');
      }
    } else {
      link.href = 'login.html';
      if (link.dataset.authLabel !== undefined) {
        link.textContent = 'Kirish';
      } else {
        link.setAttribute('aria-label', 'Kirish');
      }
    }
  });
}

/**
 * Mobil to'liq ekranli menyuni boshqaradi.
 */
function initMobileMenu() {
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const menu = document.querySelector('[data-mobile-menu]');

  if (!openBtn || !closeBtn || !menu) return;

  function openMenu() {
    menu.hidden = false;
    // Keyingi kadrda .is-open qo'shilsa, CSS animatsiyasi silliq ishlaydi
    requestAnimationFrame(() => {
      menu.classList.add('is-open');
    });
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeMenu() {
    menu.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    // Animatsiya tugagach hidden=true qilamiz
    const onTransitionEnd = () => {
      menu.hidden = true;
      menu.removeEventListener('transitionend', onTransitionEnd);
    };
    menu.addEventListener('transitionend', onTransitionEnd);

    // prefers-reduced-motion bo'lsa, darhol yopiladi
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      menu.hidden = true;
    }
    openBtn.focus();
  }

  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);

  // Escape tugmasi bosilganda menyuni yopish
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      closeMenu();
    }
  });
}

/**
 * Mobilda qidiruv maydonini ochib-yopadi.
 */
function initMobileSearch() {
  const toggleBtn = document.querySelector('[data-search-toggle]');
  const searchPanel = document.querySelector('[data-mobile-search]');

  if (!toggleBtn || !searchPanel) return;

  toggleBtn.addEventListener('click', () => {
    const isHidden = searchPanel.hidden;
    searchPanel.hidden = !isHidden;
    toggleBtn.setAttribute('aria-expanded', String(isHidden));

    if (isHidden) {
      const input = searchPanel.querySelector('input');
      if (input) input.focus();
    }
  });
}

/**
 * Skroll yo'nalishiga qarab header'ni yashiradi yoki ko'rsatadi.
 */
function initStickyHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  let lastScrollY = window.scrollY;
  const threshold = 80; // Shu masofadan keyin yashirinish boshlanadi

  window.addEventListener(
    'scroll',
    () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= threshold) {
        header.classList.remove('is-hidden');
      } else if (currentScrollY > lastScrollY) {
        // Pastga skroll
        header.classList.add('is-hidden');
      } else {
        // Yuqoriga skroll
        header.classList.remove('is-hidden');
      }

      lastScrollY = currentScrollY;
    },
    { passive: true }
  );
}
