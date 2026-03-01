/**
 * Profile edit modal - avatar, name, date of birth
 * Shared across profile-orders, profile-wishlist, profile-refer
 */
(function () {
  const STORAGE_KEY = 'nomadspoon_profile';

  function getStoredProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveProfile(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save profile:', e);
    }
  }

  function formatDobForDisplay(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function syncFromStorage() {
    const profile = getStoredProfile();
    const nameEl = document.getElementById('accountName');
    const dobEl = document.getElementById('accountDob');
    const avatarEl = document.getElementById('accountAvatar');

    if (!nameEl) return;

    if (profile) {
      if (profile.name) nameEl.textContent = profile.name;
      if (profile.dob) {
        if (dobEl) {
          dobEl.textContent = 'DOB: ' + formatDobForDisplay(profile.dob);
          dobEl.style.display = '';
        }
      }
      if (profile.avatarUrl && avatarEl) {
        avatarEl.innerHTML = '';
        const img = document.createElement('img');
        img.src = profile.avatarUrl;
        img.alt = 'Profile';
        avatarEl.appendChild(img);
      }
    }
  }

  function initProfileEdit() {
    const modal = document.getElementById('profileModal');
    const editBtn = document.getElementById('editProfileBtn');
    const backdrop = document.getElementById('modalBackdrop');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const form = document.getElementById('profileForm');
    const nameInput = document.getElementById('profileName');
    const dobInput = document.getElementById('profileDob');
    const avatarInput = document.getElementById('avatarInput');
    const avatarPreview = document.getElementById('avatarPreview');

    if (!modal || !editBtn || !form) return;

    syncFromStorage();

    function openModal() {
      const profile = getStoredProfile();
      if (profile) {
        nameInput.value = profile.name || 'Janvi Guliyan';
        dobInput.value = profile.dob || '';
        if (profile.avatarUrl) {
          avatarPreview.innerHTML = '';
          const img = document.createElement('img');
          img.src = profile.avatarUrl;
          img.alt = 'Preview';
          avatarPreview.appendChild(img);
        } else {
          avatarPreview.innerHTML = '<span class="material-symbols-outlined">person</span>';
        }
      } else {
        nameInput.value = document.getElementById('accountName')?.textContent || 'Janvi Guliyan';
        dobInput.value = '';
        avatarPreview.innerHTML = '<span class="material-symbols-outlined">person</span>';
      }
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    editBtn.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);

    avatarInput?.addEventListener('change', function () {
      const file = this.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        avatarPreview.innerHTML = '';
        const img = document.createElement('img');
        img.src = reader.result;
        img.alt = 'Preview';
        avatarPreview.appendChild(img);
      };
      reader.readAsDataURL(file);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = nameInput.value.trim();
      const dob = dobInput.value || null;

      let avatarUrl = null;
      const previewImg = avatarPreview.querySelector('img');
      if (previewImg && previewImg.src && previewImg.src.startsWith('data:')) {
        avatarUrl = previewImg.src;
      } else {
        const stored = getStoredProfile();
        if (stored?.avatarUrl) avatarUrl = stored.avatarUrl;
      }

      const data = { name: name || 'Janvi Guliyan', dob, avatarUrl };
      saveProfile(data);

      const nameEl = document.getElementById('accountName');
      const dobEl = document.getElementById('accountDob');
      const avatarEl = document.getElementById('accountAvatar');

      if (nameEl) nameEl.textContent = data.name;
      if (dobEl) {
        if (data.dob) {
          dobEl.textContent = 'DOB: ' + formatDobForDisplay(data.dob);
          dobEl.style.display = '';
        } else {
          dobEl.style.display = 'none';
        }
      }
      if (avatarEl) {
        avatarEl.innerHTML = '';
        if (data.avatarUrl) {
          const img = document.createElement('img');
          img.src = data.avatarUrl;
          img.alt = 'Profile';
          avatarEl.appendChild(img);
        } else {
          const icon = document.createElement('span');
          icon.className = 'material-symbols-outlined';
          icon.textContent = 'person';
          avatarEl.appendChild(icon);
        }
      }

      avatarInput.value = '';
      closeModal();
    });

    modal?.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfileEdit);
  } else {
    initProfileEdit();
  }
})();
