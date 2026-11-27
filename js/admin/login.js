/* ==========================================================================
   Admin Login JS
   ========================================================================== */

import { isAdminLoggedIn, loginAdmin } from '../utils.js';

document.addEventListener('DOMContentLoaded', () => {
  if (isAdminLoggedIn()) {
    window.location.href = 'index.html';
    return;
  }

  const form = document.querySelector('[data-admin-login-form]');
  const errorEl = document.querySelector('[data-admin-login-error]');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (errorEl) errorEl.hidden = true;

    const username = form.username.value.trim();
    const password = form.password.value;
    const result = loginAdmin(username, password);

    if (!result.ok) {
      if (errorEl) {
        errorEl.textContent = result.error;
        errorEl.hidden = false;
      }
      return;
    }

    window.location.href = 'index.html';
  });
});
