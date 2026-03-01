/**
 * Bundle Product page - filters, add to bundle, wish toggle, hamburger
 */
const maxPacks = 5;
let bundleItems = [];

// === FILTERS ===
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.product-grid .card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const category = card.dataset.category;
        const show = filter === 'all' || category === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
}

// === BUNDLE CART ===
function renderCart() {
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartSummaryEl = document.getElementById('cartSummary');
  const bundleFill = document.getElementById('bundleFill');
  const bundleThumb = document.getElementById('bundleThumb');
  const bundleText = document.getElementById('bundleText');
  const cartTotal = document.getElementById('cartTotal');
  const cartOriginal = document.getElementById('cartOriginal');
  const bundleSavings = document.getElementById('bundleSavings');

  if (!cartItemsEl) return;

  const count = bundleItems.length;

  // Progress bar
  const percent = (count / maxPacks) * 100;
  if (bundleFill) bundleFill.style.width = percent + '%';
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

  // Remove old cart items (keep cart-empty for structure, but we'll replace contents)
  cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

  let subtotal = 0;
  const itemCounts = {};
  bundleItems.forEach(item => {
    itemCounts[item.title] = (itemCounts[item.title] || 0) + 1;
    subtotal += parseFloat(item.price);
  });

  bundleItems.forEach((item, i) => {
    const qty = itemCounts[item.title];
    const isFirstOfKind = bundleItems.findIndex(p => p.title === item.title) === i;
    if (!isFirstOfKind) return;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="thumb">
        <img src="${item.img}" alt="${item.title}">
      </div>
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
    if (discount > 0) {
      cartOriginal.textContent = `₹${subtotal.toFixed(2)}`;
      cartOriginal.style.display = '';
    } else {
      cartOriginal.style.display = 'none';
    }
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

  const title = btn.dataset.title;
  const img = btn.dataset.img;
  const price = btn.dataset.price;
  const weight = btn.dataset.weight;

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

// === WISH TOGGLE ===
document.querySelectorAll('.wish').forEach(button => {
  button.addEventListener('click', function () {
    this.classList.toggle('active');
    const icon = this.querySelector('.material-icons');
    if (icon) {
      icon.textContent = this.classList.contains('active') ? 'favorite' : 'favorite_border';
    }
  });
});

// === MOBILE HALF-PAGE MENU ===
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
  initFilters();
  initBundleCart();
  initMobileMenu();
});
