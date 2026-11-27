/* ==========================================================================
   Admin Common JS — Kirish nazorati va chiqish tugmasi.
   ========================================================================== */

import { isAdminLoggedIn, logoutAdmin } from '../utils.js';

export function requireAdminAuth() {
  if (!isAdminLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  const logoutBtn = document.querySelector('[data-admin-logout]');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logoutAdmin();
      window.location.href = 'login.html';
    });
  }
  return true;
}

export function resolveAdminImg(path) {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('../')) {
    return path;
  }
  return `../${path}`;
}
