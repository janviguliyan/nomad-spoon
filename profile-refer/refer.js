/**
 * Refer and Earn page interactions
 */

// Copy referral code to clipboard
function initCopyButton() {
  const copyBtn = document.getElementById('copyReferralBtn');
  const codeEl = document.getElementById('referralCode');

  if (!copyBtn || !codeEl) return;

  copyBtn.addEventListener('click', async () => {
    const code = codeEl.textContent.trim();
    try {
      await navigator.clipboard.writeText(code);
      copyBtn.classList.add('copied');
      copyBtn.innerHTML = '<span class="material-symbols-outlined">check</span> Copied';
      setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyBtn.innerHTML = 'Copy';
      }, 2000);
    } catch (err) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = '<span class="material-symbols-outlined">check</span> Copied';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.innerHTML = 'Copy';
        }, 2000);
      } catch (e) {
        console.error('Copy failed:', e);
      }
      document.body.removeChild(textarea);
    }
  });
}

// Mobile half-page menu
function initMobileMenu() {
  const hamburger = document.getElementById('navHamburger');
  const menu = document.getElementById('mobileMenu');
  const backdrop = document.getElementById('mobileMenuBackdrop');

  if (!hamburger || !menu) return;

  function closeMenu() {
    hamburger.classList.remove('is-open');
    menu.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('is-open');
    menu.classList.toggle('is-open');
    document.body.style.overflow = menu.classList.contains('is-open') ? 'hidden' : '';
  });

  backdrop?.addEventListener('click', closeMenu);
  menu.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initCopyButton();
  initMobileMenu();
});
