/**
 * NAWADIR BD - Shared Multi-Page Layout Shell
 * Zero Admin links on any public menu, header, drawer, or footer.
 */
(function injectSharedLayout() {
  const page = document.body ? document.body.dataset.page : '';
  const path = window.location.pathname || '/';

  let loaderShown = false;
  try { loaderShown = sessionStorage.getItem('nw_loader_shown') === '1'; } catch (_) {}

  const loaderHtml = `
    <div id="smart-loader" class="${loaderShown ? 'hidden' : ''}">
      <div class="loader-ring mb-2"></div>
      <img src="/assets/img/logo.jpg" alt="NAWADIR BD" class="nw-logo-clean mb-2" style="width:88px;height:auto;border:none;background:transparent;padding:0;box-shadow:none;" />
      <h5 class="fw-bold mb-1" id="loader-brand-title">NAWADIR <span style="color:#FF6B00;">BD</span></h5>
      <small class="text-light opacity-75">Loading store...</small>
    </div>`;

  const toastHtml = `
    <div class="toast-container position-fixed top-0 end-0 p-3 no-print" style="z-index: 1090;" id="toast-container"></div>`;

  if (page === 'admin' || page === 'landing') {
    document.body.insertAdjacentHTML('afterbegin', loaderHtml);
    document.body.insertAdjacentHTML('beforeend', toastHtml);
    return;
  }

  const isActive = (target) => {
    if (target === '/index.html') return path === '/' || path.endsWith('/index.html');
    return path.endsWith(target);
  };

  const headerHtml = `
    <header class="nw-topbar sticky-top no-print">
      <div class="container py-2">
        <div class="row align-items-center g-2">
          <div class="col-auto col-lg-3 d-flex align-items-center gap-2">
            <button class="btn btn-light d-lg-none nw-mobile-menu-btn" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileMenuDrawer" aria-label="Open menu">
              <i class="bi bi-list"></i>
            </button>
            <a href="/index.html" class="d-flex align-items-center gap-2 text-decoration-none nw-logo-wrap">
              <img src="/assets/img/logo.jpg" alt="NAWADIR BD Logo" class="nw-logo-clean" style="width:auto;height:42px;max-width:66px;object-fit:contain;border:none;background:transparent;padding:0;box-shadow:none;" />
              <div>
                <div class="nw-brand-title" id="header-brand-title">NAWADIR <span>BD</span></div>
                <div class="nw-slogan d-none d-md-block" id="header-slogan">Your Trusted Destination for Quality Products.</div>
              </div>
            </a>
          </div>
          <div class="col-12 col-lg-5 order-3 order-lg-2">
            <form class="nw-search-group d-flex" onsubmit="app.handleHeaderSearch(event)">
              <input type="text" id="global-search-input" class="form-control" placeholder="Search products, SKU, brand..." />
              <select id="global-search-cat" class="form-select d-none d-md-block" style="max-width:155px; border-left:1px solid #E2E8F0;">
                <option value="">All category</option>
              </select>
              <button type="submit" class="btn nw-btn-orange px-3 rounded-0">Search</button>
            </form>
          </div>
          <div class="col-auto col-lg-4 ms-auto order-2 order-lg-3 d-flex justify-content-end align-items-center gap-1">
            <a href="/customer.html" class="nw-icon-btn" title="Account"><i class="bi bi-person-circle"></i><span class="d-none d-md-inline">Account</span></a>
            <a href="/track.html" class="nw-icon-btn d-none d-sm-flex" title="Track Order"><i class="bi bi-truck"></i><span class="d-none d-md-inline">Track</span></a>
            <a href="/favourites.html" class="nw-icon-btn" title="Saved"><i class="bi bi-heart"></i><span class="d-none d-md-inline">Saved</span><span class="nw-badge-count" id="fav-badge">0</span></a>
            <button class="nw-icon-btn" type="button" data-bs-toggle="offcanvas" data-bs-target="#cartSidebar" title="Cart">
              <i class="bi bi-cart3"></i><span class="d-none d-md-inline">My Cart</span><span class="nw-badge-count" id="cart-badge">0</span>
            </button>
          </div>
        </div>
      </div>
      <nav class="nw-nav-secondary d-none d-lg-block">
        <div class="container d-flex justify-content-between align-items-center">
          <ul class="nav">
            <li class="nav-item"><a class="nav-link ${isActive('/index.html') ? 'active' : ''}" href="/index.html"><i class="bi bi-house me-1"></i>Home</a></li>
            <li class="nav-item dropdown nw-mega-dropdown">
              <a class="nav-link dropdown-toggle ${isActive('/categories.html') ? 'active' : ''}" href="/categories.html" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                <i class="bi bi-grid-3x3-gap me-1"></i>Categories &amp; Brands
              </a>
              <div class="dropdown-menu nw-mega-menu shadow-lg border-0 p-3 mt-0">
                <div class="row g-3" style="min-width:520px;">
                  <div class="col-6 border-end">
                    <div class="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom">
                      <span class="fw-bold small text-success"><i class="bi bi-tags me-1"></i>ক্যাটাগরি (Categories)</span>
                    </div>
                    <div id="nav-mega-categories" class="d-grid gap-1"></div>
                  </div>
                  <div class="col-6">
                    <div class="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom">
                      <span class="fw-bold small text-primary"><i class="bi bi-award me-1"></i>ব্র্যান্ড (Brands)</span>
                    </div>
                    <div id="nav-mega-brands" class="d-grid gap-1"></div>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item"><a class="nav-link ${isActive('/products.html') ? 'active' : ''}" href="/products.html">Products</a></li>
            <li class="nav-item"><a class="nav-link ${isActive('/vouchers.html') ? 'active' : ''}" href="/vouchers.html"><i class="bi bi-ticket-perforated text-danger me-1"></i>Vouchers</a></li>
            <li class="nav-item"><a class="nav-link ${isActive('/track.html') ? 'active' : ''}" href="/track.html">Track Order</a></li>
            <li class="nav-item"><a class="nav-link ${isActive('/support.html') ? 'active' : ''}" href="/support.html"><i class="bi bi-chat-dots text-success me-1"></i>Live Support</a></li>
            <li class="nav-item"><a class="nav-link ${isActive('/contact.html') ? 'active' : ''}" href="/contact.html">Contact</a></li>
            <li class="nav-item"><a class="nav-link ${isActive('/terms.html') ? 'active' : ''}" href="/terms.html">Terms</a></li>
          </ul>
          <div class="d-flex align-items-center gap-3 small text-muted">
            <span><i class="bi bi-geo-alt-fill text-danger"></i> All Bangladesh Delivery</span>
            <button id="pwa-install-btn" class="btn btn-xs btn-dark py-0 px-2 rounded-pill d-none" onclick="app.installPWA()">
              <i class="bi bi-download me-1"></i> Install App
            </button>
          </div>
        </div>
      </nav>
    </header>`;

  const footerAndWidgetsHtml = `
    <footer class="bg-white border-top mt-5 pt-4 pt-md-5 pb-4 no-print">
      <div class="container">
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="d-flex align-items-center gap-2 mb-2 nw-logo-wrap">
              <img src="/assets/img/logo.jpg" alt="NAWADIR BD" loading="lazy" class="nw-logo-clean" style="width:auto;height:48px;max-width:74px;object-fit:contain;border:none;background:transparent;padding:0;box-shadow:none;" />
              <div>
                <h5 class="fw-bold mb-0 text-success" id="footer-brand-title">NAWADIR <span style="color:#FF6B00;">BD</span></h5>
                <small class="text-muted" id="footer-slogan">Your Trusted Destination for Quality Products.</small>
              </div>
            </div>
            <p class="small text-muted mb-2"><i class="bi bi-geo-alt text-success me-1"></i><strong>Branch 1:</strong> <span id="footer-branch1">Paduar Bazar, Cumilla, Bangladesh</span></p>
            <p class="small text-muted mb-2"><i class="bi bi-geo-alt text-success me-1"></i><strong>Branch 2:</strong> <span id="footer-branch2">Gulistan, Dhaka, Bangladesh</span></p>
            <p class="small text-muted mb-1"><i class="bi bi-whatsapp text-success me-1"></i> <span id="footer-phone">+8801794053799 / +8801928899572</span></p>
            <p class="small text-muted mb-3"><i class="bi bi-envelope text-danger me-1"></i> <span id="footer-email">abdullahsaymon2@gmail.com</span></p>
            <div id="footer-social-links" class="d-flex flex-wrap gap-2"></div>
          </div>
          <div class="col-6 col-lg-2">
            <h6 class="fw-bold mb-3">Quick Links</h6>
            <ul class="list-unstyled small d-grid gap-2">
              <li><a href="/index.html" class="text-decoration-none text-muted">Home</a></li>
              <li><a href="/products.html" class="text-decoration-none text-muted">All Products</a></li>
              <li><a href="/categories.html" class="text-decoration-none text-muted">Categories &amp; Brands</a></li>
              <li><a href="/vouchers.html" class="text-decoration-none text-muted">Vouchers &amp; Offers</a></li>
              <li><a href="/terms.html" class="text-decoration-none text-muted">Terms &amp; Conditions</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-3">
            <h6 class="fw-bold mb-3">Customer Care</h6>
            <ul class="list-unstyled small d-grid gap-2">
              <li><a href="/customer.html" class="text-decoration-none text-muted">Customer Dashboard</a></li>
              <li><a href="/support.html" class="text-decoration-none text-muted">Live Support Chat</a></li>
              <li><a href="/track.html" class="text-decoration-none text-muted">Smart Order Tracking</a></li>
              <li><a href="/cart.html" class="text-decoration-none text-muted">Shopping Cart</a></li>
              <li><a href="/favourites.html" class="text-decoration-none text-muted">Saved Favourites</a></li>
              <li><a href="/contact.html" class="text-decoration-none text-muted">Contact &amp; Custom Order</a></li>
            </ul>
          </div>
          <div class="col-lg-3">
            <h6 class="fw-bold mb-3">Mobile &amp; Desktop Apps</h6>
            <p class="small text-muted">Install NAWADIR BD on Android, iOS, Windows, or macOS.</p>
            <div class="d-grid gap-2">
              <button class="btn btn-dark btn-sm" onclick="app.installPWA('mobile')"><i class="bi bi-phone me-1"></i> Mobile App (PWA)</button>
              <button class="btn btn-outline-dark btn-sm" onclick="app.installPWA('desktop')"><i class="bi bi-laptop me-1"></i> Desktop App (PWA)</button>
            </div>
          </div>
        </div>
        <hr class="my-4" />
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
          <span id="footer-copyright">© 2026 NAWADIR BD. All rights reserved.</span>
          <span class="d-flex flex-wrap align-items-center gap-2">
            <span>Developed by <a href="/developer.html" class="nw-dev-footer-link">Jainal Abedin</a></span>
            <span class="text-muted">•</span>
            <a href="https://dcitbd.com" target="_blank" rel="noopener" class="text-decoration-none text-muted fw-semibold">Dream Career IT Bangladesh</a>
          </span>
        </div>
      </div>
    </footer>

    <div class="offcanvas offcanvas-end no-print" tabindex="-1" id="cartSidebar">
      <div class="offcanvas-header border-bottom">
        <h5 class="offcanvas-title fw-bold"><i class="bi bi-cart3 text-success me-2"></i>Your Cart</h5>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column">
        <div id="cart-sidebar-items" class="flex-grow-1 overflow-auto"></div>
        <div class="border-top pt-3 mt-3">
          <div class="d-flex justify-content-between fw-bold fs-5 mb-3">
            <span>Subtotal:</span><span id="cart-sidebar-subtotal" class="text-success">৳0</span>
          </div>
          <div class="d-grid gap-2">
            <a href="/checkout.html" class="btn nw-btn-orange text-center">Proceed to Checkout</a>
            <a href="/cart.html" class="btn btn-outline-secondary btn-sm text-center">View Full Cart</a>
          </div>
        </div>
      </div>
    </div>

    <div class="offcanvas offcanvas-start no-print nw-mobile-drawer" tabindex="-1" id="mobileMenuDrawer">
      <div class="offcanvas-header bg-success text-white py-3">
        <div class="d-flex align-items-center gap-2">
          <img src="/assets/img/logo.jpg" alt="NAWADIR BD" class="nw-logo-clean" style="width:auto;height:30px;max-width:44px;object-fit:contain;border:none;background:transparent;padding:0;box-shadow:none;" />
          <h6 class="offcanvas-title fw-bold mb-0" id="drawer-brand-title">NAWADIR BD Menu</h6>
        </div>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
      </div>
      <div class="offcanvas-body p-2">
        <div class="list-group list-group-flush nw-drawer-list">
          <a class="list-group-item list-group-item-action ${isActive('/index.html') ? 'active' : ''}" href="/index.html"><i class="bi bi-house me-2"></i>Home</a>
          <a class="list-group-item list-group-item-action ${isActive('/products.html') ? 'active' : ''}" href="/products.html"><i class="bi bi-bag me-2"></i>All Products</a>
          <a class="list-group-item list-group-item-action ${isActive('/categories.html') ? 'active' : ''}" href="/categories.html"><i class="bi bi-grid me-2"></i>Categories &amp; Brands</a>
          <a class="list-group-item list-group-item-action ${isActive('/vouchers.html') ? 'active' : ''}" href="/vouchers.html"><i class="bi bi-ticket-perforated me-2"></i>Vouchers &amp; Offers</a>
          <a class="list-group-item list-group-item-action ${isActive('/support.html') ? 'active' : ''}" href="/support.html"><i class="bi bi-chat-dots me-2"></i>Live Support</a>
          <a class="list-group-item list-group-item-action ${isActive('/track.html') ? 'active' : ''}" href="/track.html"><i class="bi bi-truck me-2"></i>Track Order</a>
          <a class="list-group-item list-group-item-action ${isActive('/favourites.html') ? 'active' : ''}" href="/favourites.html"><i class="bi bi-heart me-2"></i>Saved Favourites</a>
          <a class="list-group-item list-group-item-action ${isActive('/customer.html') ? 'active' : ''}" href="/customer.html"><i class="bi bi-person me-2"></i>Customer Panel</a>
          <a class="list-group-item list-group-item-action ${isActive('/contact.html') ? 'active' : ''}" href="/contact.html"><i class="bi bi-headset me-2"></i>Contact &amp; Custom Order</a>
          <a class="list-group-item list-group-item-action ${isActive('/terms.html') ? 'active' : ''}" href="/terms.html"><i class="bi bi-file-text me-2"></i>Terms &amp; Conditions</a>
          <button type="button" id="pwa-install-btn-mobile" class="list-group-item list-group-item-action text-success fw-semibold" onclick="app.installPWA()">
            <i class="bi bi-phone me-2"></i>Install App (অ্যাপ ইনস্টল)
          </button>
        </div>
      </div>
    </div>

    <div class="modal fade no-print" id="quickViewModal" tabindex="-1">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 overflow-hidden">
          <div class="modal-header border-bottom">
            <h5 class="modal-title fw-bold" id="qv-title">Product Details</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body" id="qv-body"></div>
        </div>
      </div>
    </div>

    <div class="modal fade no-print" id="popupAdModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div class="modal-header bg-success text-white border-0">
            <h5 class="modal-title fw-bold" id="popup-ad-title">Special Offer!</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body text-center p-4" id="popup-ad-body"></div>
        </div>
      </div>
    </div>

    <div class="nw-floating-controls no-print">
      <button class="nw-fab nw-fab-scroll" onclick="window.scrollTo({top:0, behavior:'smooth'})" title="Scroll Up"><i class="bi bi-arrow-up"></i></button>
      <button class="nw-fab nw-fab-scroll" onclick="window.scrollTo({top:document.body.scrollHeight, behavior:'smooth'})" title="Scroll Down"><i class="bi bi-arrow-down"></i></button>
      <button type="button" class="nw-fab nw-fab-cart position-relative" data-bs-toggle="offcanvas" data-bs-target="#cartSidebar" title="Quick My Cart">
        <i class="bi bi-cart3"></i>
        <span id="fab-cart-badge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:0.65rem;">0</span>
      </button>
      <a href="/support.html" class="nw-fab nw-fab-support text-decoration-none" title="Live Support Chat"><i class="bi bi-chat-dots-fill"></i></a>
    </div>

    <nav class="nw-mobile-bottom-nav d-lg-none no-print">
      <a class="${isActive('/index.html') ? 'active' : ''}" href="/index.html"><i class="bi bi-house"></i><span>Home</span></a>
      <a class="${isActive('/products.html') ? 'active' : ''}" href="/products.html"><i class="bi bi-shop"></i><span>Shop</span></a>
      <button type="button" data-bs-toggle="offcanvas" data-bs-target="#cartSidebar"><i class="bi bi-cart3"></i><span>Cart</span></button>
      <a class="${isActive('/support.html') ? 'active' : ''}" href="/support.html"><i class="bi bi-chat-dots"></i><span>Support</span></a>
      <a class="${isActive('/customer.html') ? 'active' : ''}" href="/customer.html"><i class="bi bi-person"></i><span>Account</span></a>
    </nav>

    ${toastHtml}`;

  document.body.insertAdjacentHTML('afterbegin', loaderHtml + headerHtml);
  document.body.insertAdjacentHTML('beforeend', footerAndWidgetsHtml);
})();
