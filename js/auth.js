/* ==========================================================================
   Auth JS — Kirish va ro'yxatdan o'tish sahifasi (V1 frontend namunasi).
   ========================================================================== */

import { getCurrentUser, loginUser, registerUser } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  // Agar foydalanuvchi allaqachon kirgan bo'lsa, profilga yo'naltiramiz
  if (getCurrentUser()) {
    window.location.href = 'profile.html';
    return;
  }

  const tabs = document.querySelectorAll('[data-auth-tab]');
  const loginForm = document.querySelector('[data-login-form]');
  const registerForm = document.querySelector('[data-register-form]');

  function switchTab(mode) {
    tabs.forEach((tab) => {
      const isActive = tab.dataset.authTab === mode;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });
    if (loginForm) loginForm.hidden = mode !== 'login';
    if (registerForm) registerForm.hidden = mode !== 'register';
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'register') {
    switchTab('register');
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.authTab));
  });

  // Kirish formasi
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(loginForm);

      const phone = loginForm.phone.value.trim();
      const password = loginForm.password.value;
      let valid = true;

      if (phone.length < 9) {
        setFieldError(loginForm, 'phone', 'Telefon raqamini toʻgʻri kiriting.');
        valid = false;
      }
      if (password.length < 4) {
        setFieldError(loginForm, 'password', 'Parol kamida 4 ta belgidan iborat boʻlishi kerak.');
        valid = false;
      }
      if (!valid) return;

      const result = loginUser({ phone, password });
      if (!result.ok) {
        showAlert(loginForm, result.error);
        return;
      }

      window.location.href = 'profile.html';
    });
  }

  // Ro'yxatdan o'tish formasi
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(registerForm);

      const name = registerForm.name.value.trim();
      const phone = registerForm.phone.value.trim();
      const email = registerForm.email.value.trim();
      const password = registerForm.password.value;
      let valid = true;

      if (name.length < 2) {
        setFieldError(registerForm, 'name', 'Ismingizni kiriting.');
        valid = false;
      }
      if (phone.length < 9) {
        setFieldError(registerForm, 'phone', 'Telefon raqamini toʻgʻri kiriting.');
        valid = false;
      }
      if (password.length < 4) {
        setFieldError(registerForm, 'password', 'Parol kamida 4 ta belgi boʻlishi kerak.');
        valid = false;
      }
      if (!valid) return;

      const result = registerUser({ name, phone, email, password });
      if (!result.ok) {
        showAlert(registerForm, result.error);
        return;
      }

      window.location.href = 'profile.html';
    });
  }
});

function setFieldError(form, fieldName, message) {
  const input = form.querySelector(`[name="${fieldName}"]`);
  const errEl = form.querySelector(`[data-error-${fieldName}]`);
  if (input) input.classList.add('input--error');
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = false;
  }
}

function showAlert(form, message) {
  const alertEl = form.querySelector('[data-form-alert]');
  if (!alertEl) return;
  alertEl.textContent = message;
  alertEl.hidden = false;
}

function clearFormErrors(form) {
  form.querySelectorAll('.input--error').forEach((el) => el.classList.remove('input--error'));
  form.querySelectorAll('.field__error').forEach((el) => {
    el.textContent = '';
    el.hidden = true;
  });
  const alertEl = form.querySelector('[data-form-alert]');
  if (alertEl) {
    alertEl.textContent = '';
    alertEl.hidden = true;
  }
}
