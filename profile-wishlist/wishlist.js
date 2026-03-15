/**
 * Wishlist page — loads items from PHP API, renders dynamically, handles remove.
 */

const WISHLIST_API = '/api/wishlist.php';

// ── Render ────────────────────────────────────────────────────────────────────

function buildCard(item) {
  const li = document.createElement('li');
  li.className = 'card';
  li.dataset.productId = item.product_id;
  li.innerHTML = `
    <div class="card-inner">
      <div class="card-media">
        <img src="${item.img || ''}" alt="${item.title}">
        <div class="rating">
          <span>4.2</span>
          <span class="material-icons star">star</span>
          <span class="count">212</span>
        </div>
        <button class="wish active" aria-label="Remove from wishlist">
          <span class="material-icons">favorite</span>
        </button>
      </div>
      <div class="card-info">
        <div class="product-info">
          <h3 class="prod-title">${item.title}</h3>
          <div class="prod-weight">${item.weight || ''}</div>
        </div>
        <div class="price">₹${parseFloat(item.price || 0).toFixed(2)}</div>
        <div class="product-card-buttons">
          <button class="btn add">Add to Cart</button>
          <a class="details" href="#">View Details</a>
        </div>
      </div>
    </div>
  `;

  // Remove from wishlist on heart click
  li.querySelector('.wish').addEventListener('click', async () => {
    await fetch(`${WISHLIST_API}?product_id=${encodeURIComponent(item.product_id)}`, {
      method: 'DELETE',
    });
    li.remove();
    checkEmpty();
  });

  return li;
}

function checkEmpty() {
  const grid  = document.getElementById('wishlistGrid');
  let   empty = document.getElementById('wishlistEmpty');
  if (!grid) return;

  if (grid.children.length === 0) {
    if (!empty) {
      empty = document.createElement('p');
      empty.id = 'wishlistEmpty';
      empty.className = 'wishlist-empty';
      empty.textContent = 'Your wishlist is empty. Browse products to add items.';
      grid.parentElement.insertBefore(empty, grid);
    }
    empty.style.display = '';
    grid.style.display  = 'none';
  } else {
    if (empty) empty.style.display = 'none';
    grid.style.display = '';
  }
}

async function loadWishlist() {
  const grid = document.getElementById('wishlistGrid');
  if (!grid) return;

  grid.innerHTML = '';

  try {
    const res   = await fetch(WISHLIST_API);
    const items = await res.json();

    items.forEach(item => grid.appendChild(buildCard(item)));
  } catch {
    // silently fail — grid stays empty
  }

  checkEmpty();
}

// ── Mobile menu ───────────────────────────────────────────────────────────────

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

// ── Boot ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadWishlist();
  initMobileMenu();
});
