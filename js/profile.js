/* ==========================================================================
   Profile JS — Shaxsiy ma'lumotlar va saqlangan manzillar.
   ========================================================================== */

import { getCurrentUser, updateUserProfile, logoutUser } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  const guestEl = document.querySelector('[data-profile-guest]');
  const contentEl = document.querySelector('[data-profile-content]');

  if (!user) {
    if (guestEl) guestEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    return;
  }

  if (guestEl) guestEl.hidden = true;
  if (contentEl) contentEl.hidden = false;

  const profileForm = document.querySelector('[data-profile-form]');
  const profileSaved = document.querySelector('[data-profile-saved]');
  const addressForm = document.querySelector('[data-address-form]');
  const logoutBtn = document.querySelector('[data-logout-btn]');

  if (profileForm) {
    profileForm.name.value = user.name || '';
    profileForm.phone.value = user.phone || '';
    profileForm.email.value = user.email || '';

    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = profileForm.name.value.trim();
      const phone = profileForm.phone.value.trim();
      const email = profileForm.email.value.trim();

      if (name.length < 2 || phone.length < 9) return;

      updateUserProfile({ name, phone, email });
      if (profileSaved) {
        profileSaved.hidden = false;
        setTimeout(() => {
          profileSaved.hidden = true;
        }, 2500);
      }
    });
  }

  renderAddresses(user.addresses || []);

  if (addressForm) {
    addressForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = addressForm.label.value.trim() || 'Manzil';
      const address = addressForm.address.value.trim();
      if (address.length < 5) return;

      const current = getCurrentUser();
      const addresses = [...(current?.addresses || []), { id: `a_${Date.now()}`, label, address }];
      const updated = updateUserProfile({ addresses });
      addressForm.reset();
      renderAddresses(updated?.addresses || []);
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logoutUser();
      window.location.href = 'login.html';
    });
  }
});

function renderAddresses(addresses) {
  const listEl = document.querySelector('[data-address-list]');
  if (!listEl) return;

  listEl.innerHTML = '';

  if (!addresses.length) {
    listEl.innerHTML = '<p class="text-small text-muted">Hozircha saqlangan manzil yoʻq.</p>';
    return;
  }

  addresses.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'address-item';
    row.innerHTML = `
      <div class="address-item__text">
        <span class="address-item__label">${escapeHtml(item.label)}</span>
        <span class="text-small text-muted">${escapeHtml(item.address)}</span>
      </div>
      <button type="button" class="btn btn--link" data-remove-addr="${item.id}">Oʻchirish</button>
    `;

    row.querySelector('[data-remove-addr]').addEventListener('click', () => {
      const current = getCurrentUser();
      const next = (current?.addresses || []).filter((a) => a.id !== item.id);
      const updated = updateUserProfile({ addresses: next });
      renderAddresses(updated?.addresses || []);
    });

    listEl.appendChild(row);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
