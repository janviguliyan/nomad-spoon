/**
 * Bundle Product page — filters, add to bundle, wish toggle, hamburger
 * Wishlist persisted via PHP API (/api/wishlist.php).
 */
const maxPacks = 5;
let bundleItems = [];

// ── FILTERS ──────────────────────────────────────────────────────────────────

function initFilters() {
  const filterBtns = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.product-grid .card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
}

// ── BUNDLE CART ───────────────────────────────────────────────────────────────

function renderCart() {
  const cartItemsEl   = document.getElementById('cartItems');
  const cartEmptyEl   = document.getElementById('cartEmpty');
  const cartSummaryEl = document.getElementById('cartSummary');
  const bundleFill    = document.getElementById('bundleFill');
  const bundleThumb   = document.getElementById('bundleThumb');
  const bundleText    = document.getElementById('bundleText');
  const cartTotal     = document.getElementById('cartTotal');
  const cartOriginal  = document.getElementById('cartOriginal');
  const bundleSavings = document.getElementById('bundleSavings');

  if (!cartItemsEl) return;

  const count = bundleItems.length;
  const percent = (count / maxPacks) * 100;

  if (bundleFill)  bundleFill.style.width = percent + '%';
  if (bundleThumb) bundleThumb.style.left = percent + '%';
  if (count >= 3 && document.querySelector('.bundle-thumb')) {
    document.querySelector('.bundle-thumb').style.background = 'white';
  }
  if (bundleText) bundleText.innerText = `${count} / ${maxPacks} Packs Added`;

  if (count === 0) {
    cartEmptyEl.style.display = '';
    cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());
    if (cartSummaryEl) cartSummaryEl.style.display = 'none';
    return;
  }

  cartEmptyEl.style.display = 'none';
  cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

  let subtotal = 0;
  const itemCounts = {};
  bundleItems.forEach(item => {
    itemCounts[item.title] = (itemCounts[item.title] || 0) + 1;
    subtotal += parseFloat(item.price);
  });

  bundleItems.forEach((item, i) => {
    if (bundleItems.findIndex(p => p.title === item.title) !== i) return;
    const qty = itemCounts[item.title];
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="thumb"><img src="${item.img}" alt="${item.title}"></div>
      <div class="ci-info">
        <div class="ci-title">${item.title}</div>
        <div class="ci-meta">x${qty}</div>
      </div>
      <div class="ci-price">₹${(parseFloat(item.price) * qty).toFixed(2)}</div>
    `;
    cartItemsEl.appendChild(div);
  });

  if (cartSummaryEl) cartSummaryEl.style.display = '';

  const discountPercent = count >= 3 ? 10 : 0;
  const discount = subtotal * (discountPercent / 100);
  const total = subtotal - discount;

  if (cartTotal) cartTotal.textContent = `₹${total.toFixed(2)}`;
  if (cartOriginal) {
    cartOriginal.textContent = `₹${subtotal.toFixed(2)}`;
    cartOriginal.style.display = discount > 0 ? '' : 'none';
  }
  if (bundleSavings) {
    if (discount > 0) {
      bundleSavings.innerHTML = `Bundle Savings <span class="muted">-${discountPercent}% (₹${discount.toFixed(2)})</span>`;
      bundleSavings.style.display = 'flex';
    } else {
      bundleSavings.style.display = 'none';
    }
  }
}

function addToBundle(btn) {
  if (bundleItems.length >= maxPacks) return;
  const { title, img, price, weight } = btn.dataset;
  if (!title || !price) return;
  bundleItems.push({ title, img, price, weight });
  renderCart();
}

function clearBundle() {
  bundleItems = [];
  renderCart();
  const bundleThumb = document.querySelector('.bundle-thumb');
  if (bundleThumb) bundleThumb.style.background = '';
}

function initBundleCart() {
  document.querySelectorAll('.btn.add').forEach(btn => {
    btn.addEventListener('click', () => addToBundle(btn));
  });
  document.querySelector('.clear')?.addEventListener('click', clearBundle);
  renderCart();
}

// ── WISHLIST ──────────────────────────────────────────────────────────────────

const WISHLIST_API = '/api/wishlist.php';

async function fetchWishlist() {
  try {
    const res = await fetch(WISHLIST_API);
    return await res.json();
  } catch { return []; }
}

async function syncWishlistButtons() {
  const items = await fetchWishlist();
  const saved = new Set(items.map(i => i.product_id));

  document.querySelectorAll('.wish').forEach(btn => {
    const productId = btn.dataset.productId;
    if (!productId) return;
    const isActive = saved.has(productId);
    btn.classList.toggle('active', isActive);
    const icon = btn.querySelector('.material-icons');
    if (icon) icon.textContent = isActive ? 'favorite' : 'favorite_border';
  });
}

function initWishToggles() {
  document.querySelectorAll('.wish').forEach(button => {
    button.addEventListener('click', async function () {
      const productId = this.dataset.productId;
      if (!productId) return;

      const willAdd = !this.classList.contains('active');
      this.classList.toggle('active', willAdd);
      const icon = this.querySelector('.material-icons');
      if (icon) icon.textContent = willAdd ? 'favorite' : 'favorite_border';

      if (willAdd) {
        const card = this.closest('[data-category]');
        await fetch(WISHLIST_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            product_id: productId,
            title:      this.dataset.title    || productId,
            price:      this.dataset.price    || '',
            weight:     this.dataset.weight   || '',
            img:        this.dataset.img      || '',
            category:   card?.dataset.category || '',
          }),
        });
      } else {
        await fetch(`${WISHLIST_API}?product_id=${encodeURIComponent(productId)}`, {
          method: 'DELETE',
        });
      }
    });
  });
}

// ── MOBILE HALF-PAGE MENU ─────────────────────────────────────────────────────

function initMobileMenu() {
  const hamburger = document.getElementById('navHamburger');
  const menu      = document.getElementById('mobileMenu');
  const backdrop  = document.getElementById('mobileMenuBackdrop');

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
  menu.querySelectorAll('.mobile-nav-link').forEach(link => link.addEventListener('click', closeMenu));
}

// ── BOOT ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  initBundleCart();
  initWishToggles();
  syncWishlistButtons();
  initMobileMenu();
});
