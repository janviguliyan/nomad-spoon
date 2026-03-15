/**
 * Profile edit modal — avatar, name, date of birth
 * Shared across profile-orders, profile-wishlist, profile-refer
 * Persists via PHP API (/api/profile.php) with localStorage fallback.
 */
(function () {
  const STORAGE_KEY = 'nomadspoon_profile';
  const API_URL = '/api/profile.php';

  // ── helpers ──────────────────────────────────────────────────────────────

  function formatDobForDisplay(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function applyProfileToDOM(profile) {
    if (!profile) return;
    const nameEl   = document.getElementById('accountName');
    const dobEl    = document.getElementById('accountDob');
    const avatarEl = document.getElementById('accountAvatar');

    if (!nameEl) return;

    if (profile.name) nameEl.textContent = profile.name;

    if (dobEl) {
      if (profile.dob) {
        dobEl.textContent = 'DOB: ' + formatDobForDisplay(profile.dob);
        dobEl.style.display = '';
      } else {
        dobEl.style.display = 'none';
      }
    }

    if (avatarEl && profile.avatar_url) {
      avatarEl.innerHTML = '';
      const img = document.createElement('img');
      img.src = profile.avatar_url;
      img.alt = 'Profile';
      avatarEl.appendChild(img);
    }
  }

  // ── API helpers ───────────────────────────────────────────────────────────

  async function fetchProfile() {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('fetch failed');
      return await res.json();
    } catch {
      // Fallback: localStorage
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch { return null; }
    }
  }

  async function persistProfile(data) {
    // Always cache locally for instant reads
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}

    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:       data.name,
          dob:        data.dob ?? null,
          avatar_url: data.avatarUrl ?? null,
        }),
      });
    } catch { /* silently fail — data already in localStorage */ }
  }

  // ── init ──────────────────────────────────────────────────────────────────

  function initProfileEdit() {
    const modal        = document.getElementById('profileModal');
    const editBtn      = document.getElementById('editProfileBtn');
    const backdrop     = document.getElementById('modalBackdrop');
    const closeBtn     = document.getElementById('modalClose');
    const cancelBtn    = document.getElementById('modalCancel');
    const form         = document.getElementById('profileForm');
    const nameInput    = document.getElementById('profileName');
    const dobInput     = document.getElementById('profileDob');
    const avatarInput  = document.getElementById('avatarInput');
    const avatarPreview = document.getElementById('avatarPreview');

    if (!modal || !editBtn || !form) return;

    // Load profile on mount
    fetchProfile().then(applyProfileToDOM);

    // ── modal open/close ────────────────────────────────────────────────────

    async function openModal() {
      const profile = await fetchProfile();
      nameInput.value = profile?.name || 'Janvi Guliyan';
      dobInput.value  = profile?.dob  || '';

      const avatarUrl = profile?.avatar_url || profile?.avatarUrl;
      if (avatarUrl) {
        avatarPreview.innerHTML = '';
        const img = document.createElement('img');
        img.src = avatarUrl;
        img.alt = 'Preview';
        avatarPreview.appendChild(img);
      } else {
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
    modal?.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    // ── avatar file preview ─────────────────────────────────────────────────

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

    // ── form submit ─────────────────────────────────────────────────────────

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const name = nameInput.value.trim() || 'Janvi Guliyan';
      const dob  = dobInput.value || null;

      // Determine avatar URL from preview
      let avatarUrl = null;
      const previewImg = avatarPreview.querySelector('img');
      if (previewImg?.src?.startsWith('data:')) {
        avatarUrl = previewImg.src;
      } else {
        // Keep existing
        const stored = await fetchProfile();
        avatarUrl = stored?.avatar_url || stored?.avatarUrl || null;
      }

      const data = { name, dob, avatarUrl };
      await persistProfile(data);

      // Update DOM immediately
      const nameEl   = document.getElementById('accountName');
      const dobEl    = document.getElementById('accountDob');
      const avatarEl = document.getElementById('accountAvatar');

      if (nameEl) nameEl.textContent = name;
      if (dobEl) {
        if (dob) {
          dobEl.textContent = 'DOB: ' + formatDobForDisplay(dob);
          dobEl.style.display = '';
        } else {
          dobEl.style.display = 'none';
        }
      }
      if (avatarEl) {
        avatarEl.innerHTML = '';
        if (avatarUrl) {
          const img = document.createElement('img');
          img.src = avatarUrl;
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfileEdit);
  } else {
    initProfileEdit();
  }
})();
