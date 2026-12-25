/**
 * NAWADIR BD - Multi-Page Storefront & Customer Panel Controller
 * 100% Dynamic via Backend API (/api/*)
 */
const app = {
  data: {
    storageEngine: '',
    siteSettings: {},
    paymentMethods: [],
    deliveryAreas: [],
    categories: [],
    brands: [],
    variants: [],
    products: [],
    banners: [],
    ads: [],
    landingPages: [],
    popups: [],
    vouchers: [],
    reviews: [],
    cart: [],
    favourites: [],
    customer: null,
    admin: null
  },
  filterState: { search: '', category: '', brand: '', sort: 'featured' },
  lastOrder: null,
  appliedCoupon: null,
  deferredPrompt: null,
  countdownInterval: null,

  getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key) || '';
  },

  async init() {
    this.registerPWA();
    this.filterState.search = this.getQueryParam('search');
    this.filterState.category = this.getQueryParam('cat');
    this.filterState.brand = this.getQueryParam('brand');

    const loaderGuard = setTimeout(hideSmartLoader, 1500);
    await this.refreshBootstrap();
    clearTimeout(loaderGuard);
    this.renderCurrentPage();
    hideSmartLoader();

    let popShown = false;
    try { popShown = sessionStorage.getItem('nw_popup_shown') === '1'; } catch (_) {}
    const page = document.body.dataset.page || 'home';
    if (!popShown && page !== 'admin' && page !== 'print') {
      setTimeout(() => {
        const activePop = (this.data.popups || []).find((p) => p.active);
        const modalEl = document.getElementById('popupAdModal');
        if (activePop && modalEl) {
          try { sessionStorage.setItem('nw_popup_shown', '1'); } catch (_) {}
          const dlg = document.querySelector('#popupAdModal .modal-dialog');
          if (dlg) {
            dlg.classList.remove('modal-sm', 'modal-md', 'modal-lg', 'modal-xl');
            if (activePop.size && activePop.size !== 'md') dlg.classList.add('modal-' + activePop.size);
          }
          document.getElementById('popup-ad-title').textContent = activePop.title;
          document.getElementById('popup-ad-body').innerHTML = `
            <p class="mb-3">${escapeHtml(activePop.body)}</p>
            ${activePop.code ? `<div class="p-2 bg-light border border-dashed rounded-3 fw-bold fs-5 text-success mb-3">${escapeHtml(activePop.code)}</div>` : ''}
            <a href="/products.html" class="btn nw-btn-orange px-4">${escapeHtml(activePop.ctaText || 'Shop Now')}</a>`;
          new bootstrap.Modal(modalEl).show();
        }
      }, 900);
    }
  },

  registerPWA() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const toggleInstallBtns = (show) => {
      const desktopBtn = document.getElementById('pwa-install-btn');
      const mobileBtn = document.getElementById('pwa-install-btn-mobile');
      if (desktopBtn) desktopBtn.classList.toggle('d-none', !show);
      if (mobileBtn) mobileBtn.classList.toggle('d-none', !show);
    };
    if (isStandalone) {
      toggleInstallBtns(false);
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      if (!isStandalone) toggleInstallBtns(true);
    });
    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      toggleInstallBtns(false);
      if (typeof showToast === 'function') {
        showToast('NAWADIR BD অ্যাপ সফলভাবে ইনস্টল হয়েছে!', 'success');
      }
    });
  },

  async installPWA() {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      showToast('অ্যাপটি ইতিমধ্যে আপনার ডিভাইসে ইনস্টল করা আছে।', 'info');
      return;
    }
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        this.deferredPrompt = null;
        document.getElementById('pwa-install-btn')?.classList.add('d-none');
        document.getElementById('pwa-install-btn-mobile')?.classList.add('d-none');
      }
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      if (isIOS) {
        showToast('iPhone/iPad-এ ইনস্টল করতে Safari-এর Share বাটনে ট্যাপ করে "Add to Home Screen" সিলেক্ট করুন।', 'info');
      } else {
        showToast('অ্যাপটি ইনস্টল করতে ব্রাউজারের মেনু (⋮) থেকে "Install App" বা "Add to Home screen" সিলেক্ট করুন।', 'info');
      }
    }
  },

  async refreshBootstrap() {
    const res = await api.get('bootstrap');
    if (res && res.ok) {
      // Session cookies naturally expire when the browser closes (tab switches stay logged in).
      Object.assign(this.data, res);
      this.updateHeaderWidgets();
    }
  },

  updateHeaderWidgets() {
    const cartCount = (this.data.cart || []).reduce((s, i) => s + Number(i.qty || 1), 0);
    const favCount = (this.data.favourites || []).length;
    const cb = document.getElementById('cart-badge');
    const fb = document.getElementById('fav-badge');
    if (cb) cb.textContent = cartCount;
    const fcb = document.getElementById('fab-cart-badge');
    if (fcb) fcb.textContent = cartCount;
    if (fb) fb.textContent = favCount;

    const catSel = document.getElementById('global-search-cat');
    if (catSel) {
      catSel.innerHTML = `<option value="">All category</option>` +
        (this.data.categories || []).filter((c) => c.active).map((c) => `<option value="${escapeHtml(c.name)}" ${this.filterState.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
    }
    const searchInput = document.getElementById('global-search-input');
    if (searchInput && this.filterState.search) searchInput.value = this.filterState.search;

    // 2-Column Categories & Brands Mega Dropdown (Main categories only, max 10 + See All)
    const megaCats = document.getElementById('nav-mega-categories');
    if (megaCats) {
      const activeCats = (this.data.categories || []).filter((c) => c.active !== false);
      const shownCats = activeCats.slice(0, 10);
      megaCats.innerHTML = shownCats.map((c) => `
        <a class="nw-mega-item" href="/products.html?cat=${encodeURIComponent(c.name)}">
          <i class="bi ${escapeHtml(c.icon || 'bi-tag')} text-success"></i>
          <span class="text-truncate">${escapeHtml(c.name)}</span>
        </a>`).join('') + (activeCats.length > 10
        ? `<a class="nw-mega-item text-success fw-bold mt-1 border-top pt-2" href="/products.html"><i class="bi bi-arrow-right-circle"></i><span>সব দেখুন (${activeCats.length})</span></a>`
        : '');
    }
    const megaBrands = document.getElementById('nav-mega-brands');
    if (megaBrands) {
      const activeBrands = (this.data.brands || []).filter((b) => b.active !== false);
      const shownBrands = activeBrands.slice(0, 10);
      megaBrands.innerHTML = shownBrands.map((b) => `
        <a class="nw-mega-item" href="/products.html?brand=${encodeURIComponent(b.name)}">
          <i class="bi bi-award text-primary"></i>
          <span class="text-truncate">${escapeHtml(b.name)}</span>
        </a>`).join('') + (activeBrands.length > 10
        ? `<a class="nw-mega-item text-primary fw-bold mt-1 border-top pt-2" href="/categories.html#brands"><i class="bi bi-arrow-right-circle"></i><span>সব দেখুন (${activeBrands.length})</span></a>`
        : '');
    }

    // Dynamic brand, branches, phone/WhatsApp, email & social links from siteSettings
    const st = this.data.siteSettings || {};
    const brandName = (st.name || st.siteName || 'NAWADIR BD').trim();
    const parts = brandName.split(/\s+/);
    const brandHtml = parts.length > 1
      ? `${escapeHtml(parts.slice(0, -1).join(' '))} <span style="color:#FF6B00;">${escapeHtml(parts[parts.length - 1])}</span>`
      : escapeHtml(brandName);
    const primaryPhone = String(st.whatsapp1 || st.whatsapp || '').trim();
    const secondaryPhone = String(st.whatsapp2 || '').trim();
    const phoneDisplay = [primaryPhone, secondaryPhone].filter(Boolean).join(' / ');
    const b1 = String(st.branch1 || '').trim();
    const b2 = String(st.branch2 || '').trim();
    const emailVal = String(st.email || '').trim();
    const sloganVal = String(st.slogan || '').trim();

    ['header-brand-title', 'footer-brand-title', 'loader-brand-title'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = brandHtml;
    });
    const drawerBrand = document.getElementById('drawer-brand-title');
    if (drawerBrand) drawerBrand.textContent = brandName + ' Menu';
    ['header-slogan', 'footer-slogan'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && sloganVal) el.textContent = sloganVal;
    });
    const fBranch1 = document.getElementById('footer-branch1');
    if (fBranch1 && b1) fBranch1.textContent = b1;
    const fBranch2 = document.getElementById('footer-branch2');
    if (fBranch2 && b2) fBranch2.textContent = b2;
    const fPhone = document.getElementById('footer-phone');
    if (fPhone && phoneDisplay) fPhone.textContent = phoneDisplay;
    const fEmail = document.getElementById('footer-email');
    if (fEmail && emailVal) fEmail.textContent = emailVal;
    const fCopy = document.getElementById('footer-copyright');
    if (fCopy) fCopy.textContent = `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`;

    // Page-level dynamic bindings (Home, Contact, Terms, Login, 404, Track)
    const hmPhone = document.getElementById('hm-support-phone');
    if (hmPhone && phoneDisplay) hmPhone.textContent = 'সাপোর্ট: ' + (primaryPhone || phoneDisplay);
    document.querySelectorAll('[data-bind="brand"]').forEach((el) => { el.textContent = brandName; });
    document.querySelectorAll('[data-bind="slogan"]').forEach((el) => { if (sloganVal) el.textContent = sloganVal; });
    document.querySelectorAll('[data-bind="branch1"]').forEach((el) => { if (b1) el.textContent = b1; });
    document.querySelectorAll('[data-bind="branch2"]').forEach((el) => { if (b2) el.textContent = b2; });
    document.querySelectorAll('[data-bind="phone"]').forEach((el) => { if (phoneDisplay) el.textContent = phoneDisplay; });
    document.querySelectorAll('[data-bind="primary-phone"]').forEach((el) => { if (primaryPhone) el.textContent = primaryPhone; });
    document.querySelectorAll('[data-bind="email"]').forEach((el) => { if (emailVal) el.textContent = emailVal; });
    document.querySelectorAll('[data-bind-href="tel"]').forEach((el) => {
      if (primaryPhone) el.href = 'tel:' + primaryPhone.replace(/[^+\d]/g, '');
    });
    document.querySelectorAll('[data-bind-href="mailto"]').forEach((el) => {
      if (emailVal) el.href = 'mailto:' + emailVal;
    });
    document.querySelectorAll('[data-bind-href="map1"]').forEach((el) => {
      if (b1) el.href = 'https://maps.google.com/?q=' + encodeURIComponent(b1);
    });
    document.querySelectorAll('[data-bind-href="map2"]').forEach((el) => {
      if (b2) el.href = 'https://maps.google.com/?q=' + encodeURIComponent(b2);
    });

    // Footer social icons (no public WhatsApp button per requirement)
    const socialWrap = document.getElementById('footer-social-links');
    if (socialWrap) {
      const sl = st.socialLinks || {};
      const items = [
        { key: 'facebookPage', icon: 'bi-facebook', bg: '#1877F2', title: 'Facebook Page' },
        { key: 'facebookGroup', icon: 'bi-people-fill', bg: '#0A66C2', title: 'Facebook Group' },
        { key: 'youtube', icon: 'bi-youtube', bg: '#FF0000', title: 'YouTube' },
        { key: 'instagram', icon: 'bi-instagram', bg: 'linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)', title: 'Instagram' },
        { key: 'tiktok', icon: 'bi-tiktok', bg: '#000000', title: 'TikTok' },
        { key: 'telegram', icon: 'bi-telegram', bg: '#229ED9', title: 'Telegram' },
        { key: 'twitter', icon: 'bi-twitter-x', bg: '#111827', title: 'Twitter / X' },
        { key: 'linkedin', icon: 'bi-linkedin', bg: '#0A66C2', title: 'LinkedIn' },
        { key: 'messenger', icon: 'bi-messenger', bg: '#0084FF', title: 'Messenger' },
        { key: 'pinterest', icon: 'bi-pinterest', bg: '#BD081C', title: 'Pinterest' }
      ];
      socialWrap.innerHTML = items.filter((it) => sl[it.key] && String(sl[it.key]).trim()).map((it) => {
        const href = String(sl[it.key]).trim();
        return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener" class="nw-social-btn" style="background:${it.bg};" title="${it.title}"><i class="bi ${it.icon}"></i></a>`;
      }).join('');
    }

    this.renderCartSidebar();
  },

  handleHeaderSearch(e) {
    e.preventDefault();
    const q = encodeURIComponent(document.getElementById('global-search-input').value.trim());
    const cat = encodeURIComponent(document.getElementById('global-search-cat').value);
    window.location.href = `/products.html?search=${q}&cat=${cat}`;
  },

  renderCurrentPage() {
    const page = document.body.dataset.page || 'home';
    const root = document.getElementById('app-root');
    if (!root) return;
    if (this.countdownInterval) clearInterval(this.countdownInterval);

    switch (page) {
      case 'home': root.innerHTML = this.viewHome(); this.startDealCountdown(); break;
      case 'products': root.innerHTML = this.viewProducts(); break;
      case 'product': root.innerHTML = this.viewProductDetail(this.getQueryParam('id') || this.getQueryParam('slug')); break;
      case 'cart': root.innerHTML = this.viewCart(); break;
      case 'favourites': root.innerHTML = this.viewFavourites(); break;
      case 'categories': root.innerHTML = this.viewCategories(); break;
      case 'contact': root.innerHTML = this.viewContact(); break;
      case 'terms': root.innerHTML = this.viewTerms(); break;
      case 'login': root.innerHTML = this.viewAuth(this.getQueryParam('mode') || 'login'); break;
      case 'checkout': root.innerHTML = this.viewCheckout(); break;
      case 'order-success': root.innerHTML = this.viewOrderSuccess(); break;
      case 'vouchers': root.innerHTML = this.viewVouchers(); break;
      case 'track': root.innerHTML = this.viewTrack(this.getQueryParam('order')); break;
      case 'print': root.innerHTML = this.viewPrint(this.getQueryParam('order')); break;
      case 'customer': this.renderCustomerPanel(this.getQueryParam('tab') || 'dashboard'); return;
      case 'admin-login':
        if (this.data.admin) { window.location.href = '/admin.html'; return; }
        root.innerHTML = adminPanel.viewLogin();
        return;
      case 'admin':
        adminPanel.render(this.getQueryParam('tab') || 'dashboard');
        return;
      default: root.innerHTML = this.view404(); break;
    }
    setTimeout(animateDigitalCounters, 60);
  },

  // ---------- CART & FAVOURITES ----------
  async buyNow(productId, variantLabel = '', qty = 1) {
    await this.addToCart(productId, variantLabel, qty);
    window.location.href = '/checkout.html';
  },

  async addToCart(productId, variantLabel = '', qty = 1) {
    const prod = this.data.products.find((p) => p.id === productId);
    if (!prod) return;
    let price = prod.price;
    if (variantLabel && Array.isArray(prod.variants)) {
      const v = prod.variants.find((x) => x.label === variantLabel);
      if (v) price = v.price;
    }
    const existing = this.data.cart.find((c) => c.productId === productId && (c.variant || '') === variantLabel);
    if (existing) existing.qty += Number(qty || 1);
    else this.data.cart.push({ productId, name: prod.name, image: prod.image, variant: variantLabel, price, qty: Number(qty || 1) });

    this.updateHeaderWidgets();
    await api.post('cart/update', { cart: this.data.cart });
    showToast(`${prod.name} added to cart!`);
  },

  async updateCartQty(idx, delta) {
    if (!this.data.cart[idx]) return;
    this.data.cart[idx].qty += delta;
    if (this.data.cart[idx].qty <= 0) this.data.cart.splice(idx, 1);
    this.updateHeaderWidgets();
    await api.post('cart/update', { cart: this.data.cart });
    const p = document.body.dataset.page;
    if (p === 'cart' || p === 'checkout') this.renderCurrentPage();
  },

  async removeCartItem(idx) {
    this.data.cart.splice(idx, 1);
    this.updateHeaderWidgets();
    await api.post('cart/update', { cart: this.data.cart });
    if (document.body.dataset.page === 'cart') this.renderCurrentPage();
  },

  async toggleFavourite(productId) {
    const res = await api.post('favourites/toggle', { productId });
    if (res.ok) {
      this.data.favourites = res.favourites;
      this.updateHeaderWidgets();
      showToast('Favourites updated!');
      const p = document.body.dataset.page;
      if (p === 'favourites' || p === 'home' || p === 'products') this.renderCurrentPage();
    }
  },

  renderCartSidebar() {
    const el = document.getElementById('cart-sidebar-items');
    const subEl = document.getElementById('cart-sidebar-subtotal');
    if (!el || !subEl) return;
    const cart = this.data.cart || [];
    if (cart.length === 0) {
      el.innerHTML = `<div class="text-center text-muted py-5"><i class="bi bi-cart-x fs-1"></i><p class="mt-2">Your cart is empty</p></div>`;
      subEl.textContent = '৳0';
      return;
    }
    let total = 0;
    el.innerHTML = cart.map((item, idx) => {
      total += Number(item.price) * Number(item.qty);
      return `
        <div class="d-flex align-items-center gap-2 border-bottom py-2">
          <img src="${item.image}" style="width:52px;height:52px;object-fit:contain;border-radius:8px;background:#f8fafc;" />
          <div class="flex-grow-1 small">
            <div class="fw-semibold text-truncate" style="max-width:165px;">${escapeHtml(item.name)}</div>
            ${item.variant ? `<span class="badge bg-light text-dark border">${escapeHtml(item.variant)}</span>` : ''}
            <div class="text-success fw-bold">৳${Number(item.price).toLocaleString()} × ${item.qty}</div>
          </div>
          <div class="d-flex flex-column align-items-end gap-1">
            <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="app.removeCartItem(${idx})" title="Remove item"><i class="bi bi-trash"></i></button>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-secondary py-0 px-2" onclick="app.updateCartQty(${idx}, -1)">-</button>
              <button class="btn btn-outline-secondary py-0 px-2" onclick="app.updateCartQty(${idx}, 1)">+</button>
            </div>
          </div>
        </div>`;
    }).join('');
    subEl.textContent = '৳' + total.toLocaleString();
  },

  renderProductCard(p) {
    const isFav = (this.data.favourites || []).includes(p.id);
    const disc = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
    const defVar = p.variants && p.variants[0] ? escapeHtml(p.variants[0].label) : '';
    const waText = encodeURIComponent(`Hello NAWADIR BD, I want to order: ${p.name} (SKU: ${p.sku}) - Price: ৳${p.price}`);
    return `
      <div class="col-6 col-md-4 col-lg-3">
        <div class="nw-product-card">
          <div class="nw-product-img-wrap">
            ${disc > 0 ? `<span class="nw-discount-badge">-${disc}%</span>` : ''}
            ${p.type === 'digital' ? `<span class="badge bg-primary position-absolute bottom-0 start-0 m-2">Digital</span>` : ''}
            <div class="nw-card-actions" style="z-index:5;">
              <button class="nw-card-action-btn ${isFav ? 'active' : ''}" onclick="app.toggleFavourite('${p.id}')" title="Save"><i class="bi bi-heart${isFav ? '-fill' : ''}"></i></button>
              <a class="nw-card-action-btn" href="/product.html?id=${encodeURIComponent(p.id)}" title="View Product"><i class="bi bi-eye"></i></a>
            </div>
            <a href="/product.html?id=${encodeURIComponent(p.id)}" class="d-block w-100 h-100">
              <div id="pcar-${p.id}" class="carousel slide carousel-fade h-100" data-bs-ride="carousel" data-bs-interval="2600">
                <div class="carousel-inner h-100">
                  ${((p.images && p.images.length) ? p.images : [p.image]).map((img, i) => `
                    <div class="carousel-item ${i === 0 ? 'active' : ''} h-100 d-flex align-items-center justify-content-center">
                      <img src="${img}" alt="${escapeHtml(p.name)}" style="max-height:175px; max-width:100%; object-fit:contain;" />
                    </div>`).join('')}
                </div>
              </div>
            </a>
          </div>
          <div class="p-3 d-flex flex-column flex-grow-1">
            <small class="text-muted">${escapeHtml(p.brand)} • ${escapeHtml(p.category)}</small>
            <a href="/product.html?id=${encodeURIComponent(p.id)}" class="text-decoration-none text-dark">
              <h6 class="fw-bold mt-1 mb-1 text-truncate">${escapeHtml(p.name)}</h6>
            </a>
            <div class="small text-warning mb-2"><i class="bi bi-star-fill"></i> ${p.rating || 5.0} <span class="text-muted">(${p.reviewsCount || 0})</span></div>
            <div class="mt-auto">
              <div class="d-flex align-items-baseline gap-2 mb-2">
                <span class="fw-bold fs-5 text-success">৳${Number(p.price).toLocaleString()}</span>
                ${p.oldPrice > p.price ? `<small class="text-muted text-decoration-line-through">৳${Number(p.oldPrice).toLocaleString()}</small>` : ''}
              </div>
              <div class="d-flex gap-1">
                <button class="btn nw-btn-orange btn-sm flex-grow-1" onclick="app.buyNow('${p.id}', '${defVar}')">Buy Now</button>
                <button class="btn nw-btn-green btn-sm px-2" onclick="app.addToCart('${p.id}', '${defVar}')" title="Add to Cart"><i class="bi bi-cart-plus fs-6"></i></button>
              </div>

            </div>
          </div>
        </div>
      </div>`;
  },

  viewProductDetail(idOrSlug) {
    const p = (this.data.products || []).find((x) => x.id === idOrSlug || x.slug === idOrSlug) || (this.data.products || [])[0];
    if (!p) return `<div class="nw-card p-5 text-center"><h4>Product not found</h4><a href="/products.html" class="btn nw-btn-orange mt-2">Browse Products</a></div>`;
    const isFav = (this.data.favourites || []).includes(p.id);
    const disc = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
    const revs = (this.data.reviews || []).filter((r) => r.productId === p.id);
    const related = (this.data.products || []).filter((x) => x.active && x.id !== p.id && x.category === p.category).slice(0, 4);
    const waText = encodeURIComponent(`Hello NAWADIR BD, I want to order: ${p.name} (SKU: ${p.sku}) - Price: ৳${p.price}`);

    return `
      <nav aria-label="breadcrumb" class="mb-3">
        <ol class="breadcrumb small">
          <li class="breadcrumb-item"><a href="/index.html" class="text-success text-decoration-none">Home</a></li>
          <li class="breadcrumb-item"><a href="/products.html?cat=${encodeURIComponent(p.category)}" class="text-success text-decoration-none">${escapeHtml(p.category)}</a></li>
          <li class="breadcrumb-item active">${escapeHtml(p.name)}</li>
        </ol>
      </nav>

      <div class="nw-card p-3 p-md-4 mb-4 fade-in-up">
        <div class="row g-4 align-items-center">
          <div class="col-lg-5">
            <div class="bg-light rounded-4 p-4 text-center position-relative overflow-hidden border" style="min-height:360px; display:flex; align-items:center; justify-content:center;">
              ${disc > 0 ? `<span class="nw-discount-badge fs-6 px-3 py-1">-${disc}% OFF</span>` : ''}
              <div id="pd-carousel" class="carousel slide w-100" data-bs-ride="carousel" data-bs-interval="2800">
                <div class="carousel-inner">
                  ${((p.images && p.images.length) ? p.images : [p.image]).map((img, i) => `
                    <div class="carousel-item ${i === 0 ? 'active' : ''}">
                      <img src="${img}" alt="${escapeHtml(p.name)}" class="img-fluid rounded-3" style="max-height:320px; transition:transform 0.35s;" onmouseover="this.style.transform='scale(1.07)'" onmouseout="this.style.transform='scale(1)'" />
                    </div>`).join('')}
                </div>
                <button class="carousel-control-prev" type="button" data-bs-target="#pd-carousel" data-bs-slide="prev"><span class="carousel-control-prev-icon bg-dark rounded-circle p-2"></span></button>
                <button class="carousel-control-next" type="button" data-bs-target="#pd-carousel" data-bs-slide="next"><span class="carousel-control-next-icon bg-dark rounded-circle p-2"></span></button>
              </div>
            </div>
          </div>
          <div class="col-lg-7">
            <div class="d-flex flex-wrap gap-2 mb-2">
              <span class="badge bg-success-subtle text-success border border-success-subtle">${escapeHtml(p.category)}</span>
              ${p.subCategory ? `<span class="badge bg-light text-dark border">${escapeHtml(p.subCategory)}</span>` : ''}
              <span class="badge bg-dark">SKU: ${escapeHtml(p.sku)}</span>
            </div>
            <h2 class="fw-bold mb-2">${escapeHtml(p.name)}</h2>
            <div class="d-flex align-items-center gap-3 mb-3 small">
              <span class="text-warning fw-bold"><i class="bi bi-star-fill"></i> ${p.rating || 5.0} (${revs.length} Reviews)</span>
              <span class="text-muted">Brand: <strong>${escapeHtml(p.brand)}</strong></span>
              <span class="badge ${p.stock > 0 ? 'bg-success' : 'bg-danger'}">${p.stock > 0 ? 'In Stock (' + p.stock + ')' : 'Out of Stock'}</span>
            </div>
            <div class="p-3 rounded-4 bg-light border mb-3 d-flex align-items-baseline gap-3">
              <span class="display-6 fw-bold text-success mb-0" id="pd-price">৳${Number(p.price).toLocaleString()}</span>
              ${p.oldPrice > p.price ? `<span class="fs-5 text-muted text-decoration-line-through">৳${Number(p.oldPrice).toLocaleString()}</span>` : ''}
            </div>
            <p class="text-muted mb-3">${escapeHtml(p.description)}</p>

            ${p.variants && p.variants.length ? `
              <div class="mb-3">
                <label class="form-label small fw-bold">Select Variant:</label>
                <select id="pd-variant" class="form-select" style="max-width:260px;" onchange="document.getElementById('pd-price').textContent='৳'+Number(this.selectedOptions[0].dataset.price).toLocaleString()">
                  ${p.variants.map((v) => `<option value="${escapeHtml(v.label)}" data-price="${v.price}">${escapeHtml(v.label)} — ৳${v.price}</option>`).join('')}
                </select>
              </div>` : ''}

            <div class="d-flex align-items-center gap-3 mb-3">
              <label class="small fw-bold mb-0">Quantity:</label>
              <div class="input-group input-group-sm" style="width:120px;">
                <button class="btn btn-outline-secondary" type="button" onclick="const el=document.getElementById('pd-qty'); el.value=Math.max(1, Number(el.value)-1)">-</button>
                <input id="pd-qty" type="number" class="form-control text-center fw-bold" value="1" min="1" />
                <button class="btn btn-outline-secondary" type="button" onclick="const el=document.getElementById('pd-qty'); el.value=Number(el.value)+1">+</button>
              </div>
              <button class="btn btn-sm ${isFav ? 'btn-danger' : 'btn-outline-danger'}" onclick="app.toggleFavourite('${p.id}')"><i class="bi bi-heart${isFav ? '-fill' : ''} me-1"></i>${isFav ? 'Saved' : 'Save'}</button>
            </div>

            <div class="row g-2">
              <div class="col-sm-6"><button class="btn nw-btn-orange w-100 py-2 fw-bold" onclick="app.buyNow('${p.id}', document.getElementById('pd-variant')?.value || '', document.getElementById('pd-qty').value)">Buy Now</button></div>
              <div class="col-sm-6"><button class="btn nw-btn-green w-100 py-2 fw-bold" onclick="app.addToCart('${p.id}', document.getElementById('pd-variant')?.value || '', document.getElementById('pd-qty').value)"><i class="bi bi-cart-plus me-1"></i> Add to Cart</button></div>
            </div>

            <div class="row g-2 mt-3 small text-muted">
              <div class="col-4"><div class="p-2 bg-light rounded-3 text-center border"><i class="bi bi-truck text-success d-block fs-5"></i>Fast Delivery</div></div>
              <div class="col-4"><div class="p-2 bg-light rounded-3 text-center border"><i class="bi bi-cash-coin text-warning d-block fs-5"></i>Cash On Delivery</div></div>
              <div class="col-4"><div class="p-2 bg-light rounded-3 text-center border"><i class="bi bi-shield-check text-primary d-block fs-5"></i>100% Authentic</div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Description, Specifications & Reviews Tabs -->
      <div class="nw-card p-4 mb-4">
        <ul class="nav nav-tabs mb-3" role="tablist">
          <li class="nav-item"><button class="nav-link active fw-bold" data-bs-toggle="tab" data-bs-target="#tab-desc">Description & Specs</button></li>
          <li class="nav-item"><button class="nav-link fw-bold" data-bs-toggle="tab" data-bs-target="#tab-rev">Customer Reviews (${revs.length})</button></li>
        </ul>
        <div class="tab-content">
          <div class="tab-pane fade show active" id="tab-desc">
            <p>${escapeHtml(p.description)}</p>
            <div class="p-3 bg-light rounded-3 border small"><strong>Specifications:</strong> ${escapeHtml(p.specs)}</div>
          </div>
          <div class="tab-pane fade" id="tab-rev">
            <div class="mb-3">${revs.map((r) => `<div class="border-bottom py-2"><strong>${escapeHtml(r.author)}</strong> <span class="text-warning">${'★'.repeat(r.rating)}</span><p class="small text-muted mb-0">${escapeHtml(r.comment)}</p></div>`).join('') || '<p class="text-muted">No reviews yet. Be the first!</p>'}</div>
            ${this.data && this.data.customer ? `
              <form class="row g-2" onsubmit="app.submitReview(event, '${p.id}', '${escapeHtml(p.name)}')">
                <div class="col-md-3"><input readonly name="author" class="form-control form-control-sm bg-light" value="${escapeHtml(this.data.customer.name || '')}" /></div>
                <div class="col-md-2"><select name="rating" class="form-select form-select-sm"><option value="5">5★</option><option value="4">4★</option><option value="3">3★</option><option value="2">2★</option><option value="1">1★</option></select></div>
                <div class="col-md-5"><input required name="comment" class="form-control form-control-sm" placeholder="পণ্য সম্পর্কে আপনার মতামত লিখুন..." /></div>
                <div class="col-md-2"><button class="btn nw-btn-green btn-sm w-100">Submit</button></div>
              </form>` : `
              <div class="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2 small mb-0">
                <span><i class="bi bi-lock-fill text-warning me-1"></i>রিভিউ লিখতে হলে অবশ্যই লগইন থাকতে হবে।</span>
                <a href="/login.html?next=${encodeURIComponent('/product.html?id=' + p.id)}" class="btn nw-btn-green btn-sm">লগইন করুন</a>
              </div>`}
          </div>
        </div>
      </div>

      <!-- Related Products -->
      ${related.length ? `
        <section class="mb-4">
          <h4 class="fw-bold mb-3">Related Products</h4>
          <div class="row g-3">${related.map((rp) => this.renderProductCard(rp)).join('')}</div>
        </section>` : ''}`;
  },

  openQuickView(productId) {
    const p = this.data.products.find((x) => x.id === productId);
    if (!p) return;
    const revs = (this.data.reviews || []).filter((r) => r.productId === productId);
    document.getElementById('qv-title').textContent = p.name;
    document.getElementById('qv-body').innerHTML = `
      <div class="row g-4">
        <div class="col-md-5 text-center bg-light rounded-3 p-3 d-flex align-items-center justify-content-center">
          <img src="${p.image}" class="img-fluid rounded-3" style="max-height:280px;" />
        </div>
        <div class="col-md-7">
          <div class="d-flex gap-2 mb-2">
            <span class="badge bg-success">${escapeHtml(p.category)}</span>
            <span class="badge bg-secondary">${escapeHtml(p.brand)}</span>
            <span class="badge bg-dark">SKU: ${escapeHtml(p.sku)}</span>
          </div>
          <h4 class="fw-bold">${escapeHtml(p.name)}</h4>
          <div class="fs-4 fw-bold text-success mb-2">৳${Number(p.price).toLocaleString()}
            ${p.oldPrice > p.price ? `<small class="fs-6 text-muted text-decoration-line-through ms-2">৳${Number(p.oldPrice).toLocaleString()}</small>` : ''}
          </div>
          <p class="text-muted small">${escapeHtml(p.description)}</p>
          <div class="bg-light p-2 rounded-3 small mb-3"><strong>Specifications:</strong> ${escapeHtml(p.specs)}</div>
          ${p.variants && p.variants.length ? `
            <div class="mb-3"><label class="form-label small fw-bold">Select Variant:</label>
              <select id="qv-variant-select" class="form-select form-select-sm" style="max-width:240px;">
                ${p.variants.map((v) => `<option value="${escapeHtml(v.label)}">${escapeHtml(v.label)} (৳${v.price})</option>`).join('')}
              </select>
            </div>` : ''}
          <div class="d-flex gap-2">
            <button class="btn nw-btn-orange px-4" onclick="app.addToCart('${p.id}', document.getElementById('qv-variant-select')?.value || ''); bootstrap.Modal.getInstance(document.getElementById('quickViewModal')).hide();">
              <i class="bi bi-cart-plus me-1"></i> Add to Cart
            </button>
            <button class="btn btn-outline-danger" onclick="app.toggleFavourite('${p.id}')"><i class="bi bi-heart"></i> Save</button>
          </div>
        </div>
      </div>
      <hr class="my-3" />
      <h6 class="fw-bold">Customer Reviews (${revs.length})</h6>
      <div class="mb-2">${revs.map((r) => `<div class="border-bottom py-1 small"><strong>${escapeHtml(r.author)}</strong> (${r.rating}★): ${escapeHtml(r.comment)}</div>`).join('') || '<small class="text-muted">No reviews yet.</small>'}</div>
      ${this.data && this.data.customer ? `
        <form class="row g-2 mt-2" onsubmit="app.submitReview(event, '${p.id}', '${escapeHtml(p.name)}')">
          <div class="col-4"><input readonly name="author" class="form-control form-control-sm bg-light" value="${escapeHtml(this.data.customer.name || '')}" /></div>
          <div class="col-2"><select name="rating" class="form-select form-select-sm"><option value="5">5★</option><option value="4">4★</option><option value="3">3★</option><option value="2">2★</option><option value="1">1★</option></select></div>
          <div class="col-4"><input required name="comment" class="form-control form-control-sm" placeholder="মতামত লিখুন..." /></div>
          <div class="col-2"><button class="btn btn-success btn-sm w-100">Post</button></div>
        </form>` : `
        <div class="alert alert-light border d-flex justify-content-between align-items-center small mt-2 mb-0">
          <span><i class="bi bi-lock-fill text-warning me-1"></i>রিভিউ লিখতে হলে অবশ্যই লগইন করুন।</span>
          <a href="/login.html?next=${encodeURIComponent('/product.html?id=' + p.id)}" class="btn btn-success btn-sm">লগইন</a>
        </div>`}`;
    new bootstrap.Modal(document.getElementById('quickViewModal')).show();
  },

  async submitReview(e, productId, productName) {
    e.preventDefault();
    if (!this.data || !this.data.customer) {
      showToast('রিভিউ লিখতে হলে অবশ্যই লগইন করতে হবে।', 'danger');
      return;
    }
    const f = e.target;
    const res = await api.post('reviews/create', { productId, productName, author: this.data.customer.name || (f.author ? f.author.value : ''), rating: f.rating.value, comment: f.comment.value });
    if (res && res.ok) {
      showToast(res.message || 'আপনার রিভিউ জমা হয়েছে!', 'success');
      await this.refreshBootstrap();
      this.openQuickView(productId);
    } else showToast((res && res.error) || 'রিভিউ জমা দেওয়া যায়নি।', 'danger');
  },

  viewHome() {
    const activeCats = (this.data.categories || []).filter((c) => c.active);
    const activeBanners = (this.data.banners || []).filter((b) => b.active);
    const activeProds = (this.data.products || []).filter((p) => p.active);
    const deals = activeProds.filter((p) => p.isDeal).slice(0, 4);
    const featured = activeProds.slice(0, 8);

    return `
      <section class="nw-card p-3 mb-4">
        <div class="row g-3">
          <div class="col-lg-3 d-none d-lg-block nw-cat-sidebar">
            <div class="fw-bold small text-uppercase text-muted px-3 mb-2">Categories</div>
            <div class="list-group">
              ${activeCats.map((c) => `
                <a class="list-group-item d-flex align-items-center justify-content-between" href="/products.html?cat=${encodeURIComponent(c.name)}">
                  <span><i class="bi ${c.icon || 'bi-tag'} me-2 text-success"></i>${escapeHtml(c.name)}</span>
                  <i class="bi bi-chevron-right small text-muted"></i>
                </a>`).join('')}
              <a class="list-group-item text-success fw-bold" href="/categories.html"><i class="bi bi-grid me-2"></i>All Categories & Brands</a>
            </div>
          </div>
          <div class="col-lg-6">
            <div id="heroCarousel" class="carousel slide h-100" data-bs-ride="carousel">
              <div class="carousel-inner h-100 rounded-4">
                ${activeBanners.map((b, idx) => `
                  <div class="carousel-item ${idx === 0 ? 'active' : ''} h-100">
                    <div class="nw-hero-slide h-100" style="background:${b.bg || 'linear-gradient(135deg,#0D7A3E,#064E3B)'};">
                      <span class="badge bg-warning text-dark align-self-start mb-2">NAWADIR BD EXCLUSIVE</span>
                      <h2 class="fw-bold mb-2">${escapeHtml(b.title)}</h2>
                      <p class="opacity-90 mb-4">${escapeHtml(b.subtitle)}</p>
                      <div><a href="/products.html" class="btn nw-btn-orange px-4">${escapeHtml(b.cta || 'Shop Now')}</a></div>
                    </div>
                  </div>`).join('')}
              </div>
              <button class="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev"><span class="carousel-control-prev-icon"></span></button>
              <button class="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next"><span class="carousel-control-next-icon"></span></button>
            </div>
          </div>
          <div class="col-lg-3 d-flex flex-column gap-2">
            <div class="p-3 rounded-4 bg-primary-subtle border border-primary-subtle">
              <div class="d-flex align-items-center gap-2 mb-2">
                <i class="bi bi-person-circle fs-3 text-primary"></i>
                <div class="small"><div class="fw-bold">${this.data.customer ? 'Hi, ' + escapeHtml(this.data.customer.name) : 'Hi, Guest!'}</div><div class="text-muted">Let's get started</div></div>
              </div>
              ${this.data.customer ? `<a href="/customer.html" class="btn btn-primary btn-sm w-100">My Dashboard</a>` : `
                <div class="d-grid gap-1">
                  <a href="/login.html?mode=register" class="btn btn-primary btn-sm">Join Now</a>
                  <a href="/login.html" class="btn btn-light btn-sm">Log In</a>
                </div>`}
            </div>
            <a href="/vouchers.html" class="p-3 rounded-4 text-white text-decoration-none" style="background:linear-gradient(135deg,#FF6B00,#EA580C);">
              <div class="fw-bold">Get 10% OFF Voucher</div><small class="opacity-90">Use Code: NAWADIR10</small>
            </a>
            <a href="/contact.html" class="p-3 rounded-4 text-white text-decoration-none flex-grow-1 d-flex flex-column justify-content-center" style="background:#1E293B;">
              <div class="fw-bold small">Need Bulk or Custom Order?</div><small class="text-info">Request Quote Now →</small>
            </a>
          </div>
        </div>
      </section>

      <section class="row g-3 mb-4">
        <div class="col-6 col-md-3"><div class="nw-digital-stat"><div class="stat-num" data-count="${activeProds.length}" data-suffix="+">0</div><div class="small text-light opacity-75">Quality Products</div></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat"><div class="stat-num" data-count="1250" data-suffix="+">0</div><div class="small text-light opacity-75">Happy Customers</div></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat"><div class="stat-num" data-count="64">0</div><div class="small text-light opacity-75">Districts Covered</div></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat"><div class="stat-num" data-count="24" data-suffix="h">0</div><div class="small text-light opacity-75">Cumilla & Dhaka Express</div></div></div>
      </section>

      <section class="mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">Popular Categories</h5>
          <a href="/categories.html" class="text-success text-decoration-none small fw-semibold">See All →</a>
        </div>
        <div class="row g-3 justify-content-center">
          ${activeCats.map((c) => `
            <div class="col-4 col-md-2">
              <a class="nw-pop-cat" href="/products.html?cat=${encodeURIComponent(c.name)}">
                <div class="nw-pop-circle"><i class="bi ${c.icon || 'bi-box'}"></i></div>
                <div class="small fw-semibold">${escapeHtml(c.name)}</div>
              </a>
            </div>`).join('')}
        </div>
      </section>

      <section class="nw-card p-3 p-md-4 mb-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div><h5 class="fw-bold mb-0"><i class="bi bi-lightning-charge-fill text-warning me-1"></i>Deals Of The Day</h5><small class="text-muted">Limited time flash discounts</small></div>
          <div class="d-flex gap-2 align-items-center">
            <div class="nw-timer-box"><span id="cd-d">04</span><small>Days</small></div>
            <div class="nw-timer-box"><span id="cd-h">13</span><small>Hour</small></div>
            <div class="nw-timer-box"><span id="cd-m">34</span><small>Min</small></div>
            <div class="nw-timer-box"><span id="cd-s">56</span><small>Sec</small></div>
          </div>
        </div>
        <div class="row g-3">${deals.map((p) => this.renderProductCard(p)).join('')}</div>
      </section>

      <section class="mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">Today's Featured Collection</h5>
          <a href="/products.html" class="btn btn-sm btn-outline-success">View All Products</a>
        </div>
        <div class="row g-3">${featured.map((p) => this.renderProductCard(p)).join('')}</div>
      </section>`;
  },

  startDealCountdown() {
    const end = new Date(this.data.siteSettings.dealEndTime || (Date.now() + 4 * 86400000)).getTime();
    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      const elD = document.getElementById('cd-d');
      if (!elD) return;
      elD.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
      document.getElementById('cd-h').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      document.getElementById('cd-m').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      document.getElementById('cd-s').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    };
    tick();
    this.countdownInterval = setInterval(tick, 1000);
  },

  viewProducts() {
    let list = (this.data.products || []).filter((p) => p.active);
    const { search, category, brand, sort } = this.filterState;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    if (category) list = list.filter((p) => p.category === category);
    if (brand) list = list.filter((p) => p.brand === brand);
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);

    return `
      <div class="row g-4">
        <div class="col-lg-3">
          <div class="nw-card p-3">
            <h6 class="fw-bold mb-3">Filters</h6>
            <label class="form-label small fw-semibold">Category</label>
            <select class="form-select form-select-sm mb-3" onchange="app.filterState.category=this.value; app.renderCurrentPage();">
              <option value="">All Categories</option>
              ${(this.data.categories || []).map((c) => `<option value="${escapeHtml(c.name)}" ${category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            </select>
            <label class="form-label small fw-semibold">Brand</label>
            <select class="form-select form-select-sm mb-3" onchange="app.filterState.brand=this.value; app.renderCurrentPage();">
              <option value="">All Brands</option>
              ${(this.data.brands || []).map((b) => `<option value="${escapeHtml(b.name)}" ${brand === b.name ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')}
            </select>
            <a href="/products.html" class="btn btn-outline-secondary btn-sm w-100">Reset Filters</a>
          </div>
        </div>
        <div class="col-lg-9">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Products (${list.length})</h5>
            <select class="form-select form-select-sm" style="width:180px;" onchange="app.filterState.sort=this.value; app.renderCurrentPage();">
              <option value="featured" ${sort === 'featured' ? 'selected' : ''}>Featured</option>
              <option value="low" ${sort === 'low' ? 'selected' : ''}>Price: Low to High</option>
              <option value="high" ${sort === 'high' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>
          <div class="row g-3">${list.length ? list.map((p) => this.renderProductCard(p)).join('') : '<div class="col-12 text-center py-5 text-muted">No products match your filter.</div>'}</div>
        </div>
      </div>`;
  },

  viewCart() {
    const cart = this.data.cart || [];
    const subtotal = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
    return `
      <div class="nw-card p-4">
        <h4 class="fw-bold mb-4"><i class="bi bi-cart3 text-success me-2"></i>Shopping Cart</h4>
        ${cart.length === 0 ? `<div class="text-center py-5"><p class="text-muted">Your cart is empty.</p><a href="/products.html" class="btn nw-btn-orange">Browse Products</a></div>` : `
          <div class="table-responsive">
            <table class="table align-middle">
              <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead>
              <tbody>${cart.map((it, idx) => `
                <tr>
                  <td><div class="d-flex align-items-center gap-2"><img src="${it.image}" style="width:48px;height:48px;object-fit:contain;" /><div><div class="fw-bold">${escapeHtml(it.name)}</div><small class="text-muted">${escapeHtml(it.variant || 'Standard')}</small></div></div></td>
                  <td>৳${Number(it.price).toLocaleString()}</td>
                  <td><div class="btn-group btn-group-sm"><button class="btn btn-outline-secondary" onclick="app.updateCartQty(${idx},-1)">-</button><span class="btn btn-light disabled">${it.qty}</span><button class="btn btn-outline-secondary" onclick="app.updateCartQty(${idx},1)">+</button></div></td>
                  <td class="fw-bold text-success">৳${(it.price * it.qty).toLocaleString()}</td>
                  <td><button class="btn btn-sm btn-outline-danger" onclick="app.removeCartItem(${idx})"><i class="bi bi-trash"></i></button></td>
                </tr>`).join('')}</tbody>
            </table>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <div class="fs-5 fw-bold">Subtotal: <span class="text-success">৳${subtotal.toLocaleString()}</span></div>
            <a href="/checkout.html" class="btn nw-btn-orange px-4">Proceed to Order Form →</a>
          </div>`}
      </div>`;
  },

  viewFavourites() {
    const favIds = this.data.favourites || [];
    const list = (this.data.products || []).filter((p) => favIds.includes(p.id));
    return `<h4 class="fw-bold mb-3"><i class="bi bi-heart-fill text-danger me-2"></i>Saved Favourites (${list.length})</h4>
      <div class="row g-3">${list.length ? list.map((p) => this.renderProductCard(p)).join('') : '<div class="col-12 nw-card p-5 text-center text-muted">No saved items yet.</div>'}</div>`;
  },

  viewCategories() {
    return `
      <h4 class="fw-bold mb-3">All Categories & Sub-Categories</h4>
      <div class="row g-3 mb-5">${(this.data.categories || []).filter((c) => c.active).map((c) => `
        <div class="col-md-4"><div class="nw-card p-3 h-100">
          <h6 class="fw-bold text-success"><i class="bi ${c.icon || 'bi-tag'} me-2"></i>${escapeHtml(c.name)}</h6>
          <div class="small text-muted mb-2"><strong>Sub:</strong> ${(c.subCategories || []).join(', ')}</div>
          <div class="small text-muted mb-3"><strong>Child:</strong> ${(c.childCategories || []).join(', ')}</div>
          <a href="/products.html?cat=${encodeURIComponent(c.name)}" class="btn btn-sm btn-outline-success">Browse Category</a>
        </div></div>`).join('')}</div>
      <h4 class="fw-bold mb-3">Official Brands</h4>
      <div class="row g-3">${(this.data.brands || []).filter((b) => b.active).map((b) => `
        <div class="col-6 col-md-3"><a href="/products.html?brand=${encodeURIComponent(b.name)}" class="nw-card p-3 text-center fw-bold d-block text-decoration-none text-dark">${escapeHtml(b.name)}</a></div>`).join('')}</div>`;
  },

  viewVouchers() {
    const active = (this.data.vouchers || []).filter((v) => v.active);
    return `<h4 class="fw-bold mb-3"><i class="bi bi-ticket-perforated text-danger me-2"></i>Active Vouchers & Coupons</h4>
      <div class="row g-3">${active.map((v) => `
        <div class="col-md-4"><div class="nw-card p-4 border-success">
          <span class="badge bg-success mb-2">${v.type === 'percent' ? v.value + '% OFF' : '৳' + v.value + ' OFF'}</span>
          <h5 class="fw-bold">${escapeHtml(v.title || v.code)}</h5>
          <p class="small text-muted mb-2">Min Order: ৳${v.minOrder} • Expires: ${v.expires}</p>
          <div class="d-flex gap-2"><input class="form-control form-control-sm fw-bold text-center" readonly value="${escapeHtml(v.code)}" />
            <button class="btn nw-btn-orange btn-sm" onclick="navigator.clipboard.writeText('${escapeHtml(v.code)}'); showToast('Copied ${escapeHtml(v.code)}!');">Copy</button></div>
        </div></div>`).join('')}</div>`;
  },

  viewCheckout() {
    const cart = this.data.cart || [];
    if (cart.length === 0) return `<div class="nw-card p-5 text-center"><h5>Your cart is empty!</h5><a href="/products.html" class="btn nw-btn-orange mt-2">Shop Now</a></div>`;
    const areas = (this.data.deliveryAreas || []).filter((d) => d.active);
    const pms = (this.data.paymentMethods || []).filter((m) => m.active);
    const subtotal = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);

    return `
      <div class="row g-4">
        <div class="col-lg-7"><div class="nw-card p-4"><h4 class="fw-bold mb-3">Order Form (Checkout)</h4>
          <form id="checkout-form" onsubmit="app.submitOrder(event)"><div class="row g-3">
            <div class="col-md-6"><label class="form-label small fw-bold">Full Name *</label><input required name="customerName" class="form-control" value="${escapeHtml(this.data.customer?.name || '')}" onchange="app.captureIncompleteOrder()" /></div>
            <div class="col-md-6"><label class="form-label small fw-bold">Phone Number *</label><input required name="phone" class="form-control" placeholder="01XXXXXXXXX" value="${escapeHtml(this.data.customer?.phone || '')}" onchange="app.captureIncompleteOrder()" /></div>
            <div class="col-md-6"><label class="form-label small fw-bold">Email</label><input type="email" name="email" class="form-control" value="${escapeHtml(this.data.customer?.email || '')}" /></div>
            <div class="col-md-6"><label class="form-label small fw-bold">Delivery Area *</label>
              <select name="deliveryArea" id="co-area" class="form-select" onchange="app.recalcCheckoutTotal()">${areas.map((a) => `<option value="${escapeHtml(a.name)}" data-fee="${a.fee}">${escapeHtml(a.name)} (৳${a.fee})</option>`).join('')}</select></div>
            <div class="col-12"><label class="form-label small fw-bold">Full Delivery Address *</label><textarea required name="address" class="form-control" rows="2" onchange="app.captureIncompleteOrder()">${escapeHtml(this.data.customer?.address || '')}</textarea></div>
            <div class="col-12"><label class="form-label small fw-bold">Payment Method *</label>
              <select name="paymentMethod" id="co-pm" class="form-select" onchange="app.showPaymentDetails()">${pms.map((m) => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)}</option>`).join('')}</select>
              <div id="co-pm-info" class="alert alert-info small mt-2 mb-0">${escapeHtml(pms[0]?.details || '')}</div></div>
            <div class="col-12" id="co-txid-wrap" style="display:none;"><label class="form-label small fw-bold">Transaction ID / Sender Number</label><input name="txId" class="form-control" placeholder="Enter TxID" /></div>
            <div class="col-12"><button type="submit" class="btn nw-btn-orange w-100 py-2 fw-bold fs-5">Confirm Order</button></div>
          </div></form></div></div>
        <div class="col-lg-5"><div class="nw-card p-4"><h5 class="fw-bold mb-3">Order Summary</h5>
          ${cart.map((i) => `<div class="d-flex justify-content-between small py-1 border-bottom"><span>${escapeHtml(i.name)} × ${i.qty}</span><strong>৳${(i.price * i.qty).toLocaleString()}</strong></div>`).join('')}
          <div class="input-group input-group-sm my-3"><input id="co-coupon" class="form-control" placeholder="ভাউচার কোড লিখুন" /><button class="btn btn-outline-success" type="button" onclick="app.applyCheckoutCoupon()">Apply</button></div>
          <div class="d-flex justify-content-between small mb-1"><span>Subtotal</span><strong id="co-sub">৳${subtotal.toLocaleString()}</strong></div>
          <div class="d-flex justify-content-between small mb-1 text-danger"><span>Discount</span><strong id="co-disc">-৳0</strong></div>
          <div class="d-flex justify-content-between small mb-2"><span>Delivery Fee</span><strong id="co-fee">৳${areas[0]?.fee || 90}</strong></div>
          <hr /><div class="d-flex justify-content-between fs-4 fw-bold text-success"><span>Total</span><span id="co-total">৳${(subtotal + Number(areas[0]?.fee || 90)).toLocaleString()}</span></div>
        </div></div>
      </div>`;
  },

  showPaymentDetails() {
    const pmName = document.getElementById('co-pm').value;
    const pm = (this.data.paymentMethods || []).find((m) => m.name === pmName);
    document.getElementById('co-pm-info').textContent = pm ? pm.details : '';
    document.getElementById('co-txid-wrap').style.display = (pm && pm.type !== 'cod') ? 'block' : 'none';
  },

  applyCheckoutCoupon() {
    const inputEl = document.getElementById('co-coupon');
    const code = (inputEl ? inputEl.value : '').trim().toUpperCase();
    if (!code) return showToast('ভাউচার কোড লিখুন।', 'danger');
    const cust = this.data.customer;
    if (!cust) return showToast('ভাউচার ব্যবহার করতে প্রথমে লগইন করুন।', 'danger');
    const usedList = Array.isArray(cust.usedVouchers) ? cust.usedVouchers : [];
    if (usedList.includes(code)) {
      this.appliedCoupon = null;
      this.recalcCheckoutTotal();
      return showToast('এই অফার আপনি ইতিমধ্যেই ব্যবহার করে ফেলেছেন।', 'danger');
    }
    const v = (this.data.vouchers || []).find((vc) => vc.code.toUpperCase() === code && vc.active);
    if (!v) return showToast('সঠিক বা চালু থাকা ভাউচার কোড পাওয়া যায়নি।', 'danger');
    const subtotal = (this.data.cart || []).reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
    if (subtotal < Number(v.minOrder || 0)) {
      return showToast(`এই ভাউচারটি ব্যবহার করতে ন্যূনতম ৳${Number(v.minOrder || 0)} টাকার অর্ডার করতে হবে।`, 'danger');
    }
    this.appliedCoupon = v;
    showToast(`ভাউচার ${v.code} সফলভাবে এপ্লাই হয়েছে!`, 'success');
    this.recalcCheckoutTotal();
  },

  recalcCheckoutTotal() {
    const subtotal = (this.data.cart || []).reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
    const sel = document.getElementById('co-area');
    const fee = Number(sel?.selectedOptions[0]?.getAttribute('data-fee') || 90);
    let disc = 0;
    if (this.appliedCoupon && subtotal >= Number(this.appliedCoupon.minOrder || 0)) {
      disc = this.appliedCoupon.type === 'percent' ? Math.round((subtotal * this.appliedCoupon.value) / 100) : Number(this.appliedCoupon.value);
    }
    document.getElementById('co-disc').textContent = '-৳' + disc.toLocaleString();
    document.getElementById('co-fee').textContent = '৳' + fee;
    document.getElementById('co-total').textContent = '৳' + Math.max(0, subtotal - disc + fee).toLocaleString();
  },

  async captureIncompleteOrder() {
    const f = document.getElementById('checkout-form');
    if (!f) return;
    const itemsNow = this.data.cart || []; const subNow = itemsNow.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0); await api.post('orders/incomplete', { customerName: f.customerName.value, phone: f.phone.value, email: f.email ? f.email.value : '', deliveryArea: f.deliveryArea.value, address: f.address.value, items: itemsNow, subtotal: subNow });
  },

  async submitOrder(e) {
    e.preventDefault();
    const f = e.target;
    showSmartLoader();
    const res = await api.post('orders/create', {
      customerName: f.customerName.value, phone: f.phone.value, email: f.email.value,
      deliveryArea: f.deliveryArea.value, address: f.address.value, paymentMethod: f.paymentMethod.value,
      txId: f.txId ? f.txId.value : '', couponCode: this.appliedCoupon ? this.appliedCoupon.code : '', items: this.data.cart
    });
    hideSmartLoader();
    if (res.ok) {
      window.location.href = `/order-success.html?order=${encodeURIComponent(res.order.id)}&emailed=${f.email.value ? '1' : '0'}`;
    } else showToast(res.error || 'Order failed', 'danger');
  },

  viewOrderSuccess() {
    const oid = this.getQueryParam('order');
    const vCode = this.getQueryParam('voucher') || 'NAWADIR10';
    const emailed = this.getQueryParam('emailed') === '1';
    if (!oid) return `<div class="nw-card p-5 text-center"><h4>No order specified.</h4><a href="/index.html" class="btn nw-btn-orange mt-2">Go Home</a></div>`;
    return `
      <div class="nw-card p-5 text-center mx-auto" style="max-width:660px;">
        <div class="display-1 text-success mb-3"><i class="bi bi-check-circle-fill"></i></div>
        <h3 class="fw-bold">Order Confirmed!</h3>
        <p class="text-muted">Your Order ID is <span class="badge bg-dark fs-6">${escapeHtml(oid)}</span></p>
        <div class="alert alert-success small">
          <i class="bi bi-envelope-check-fill me-1"></i>
          ${emailed ? 'Your <strong>Voucher & PDF Invoice</strong> have been sent to your email and NAWADIR BD!' : 'Your Voucher & PDF Invoice are ready to download below!'}
        </div>
        <div class="d-flex flex-wrap justify-content-center gap-2 mt-4">
          <a href="/track.html?order=${encodeURIComponent(oid)}" class="btn btn-success"><i class="bi bi-truck me-1"></i> অর্ডার ট্র্যাক করুন</a>
          <a href="/index.html" class="btn nw-btn-orange">কেনাকাটা চালিয়ে যান</a>
        </div>
      </div>`;
  },

  viewTrack(prefill = '') {
    if (prefill) setTimeout(() => this.runTrackSearch(null, prefill), 80);
    return `
      <div class="nw-card p-4 mx-auto" style="max-width:720px;">
        <h4 class="fw-bold mb-3"><i class="bi bi-truck text-success me-2"></i>Smart Order Tracking</h4>
        <form class="input-group mb-4" onsubmit="app.runTrackSearch(event)">
          <input id="track-query" class="form-control" placeholder="Enter Order ID (e.g. NW-2026-1001) or Phone..." value="${escapeHtml(prefill || '')}" />
          <button class="btn nw-btn-orange px-4">Track Now</button>
        </form>
        <div id="track-results"></div>
      </div>`;
  },

  async runTrackSearch(e, directQuery = null) {
    if (e) e.preventDefault();
    const q = directQuery || document.getElementById('track-query').value.trim();
    if (!q) return;
    const res = await api.get('orders/track?q=' + encodeURIComponent(q));
    const el = document.getElementById('track-results');
    if (!res.ok || !res.orders.length) { el.innerHTML = `<div class="alert alert-warning">No order found matching "${escapeHtml(q)}".</div>`; return; }
    const steps = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
    el.innerHTML = res.orders.map((o) => {
      const currIdx = steps.indexOf(o.status);
      return `<div class="border rounded-4 p-3 mb-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><strong class="fs-5">${escapeHtml(o.id)}</strong> <span class="badge bg-success ms-2">${escapeHtml(o.status)}</span></div>
          <span class="badge bg-light text-muted border">View Only</span>
        </div>
        <div class="d-flex justify-content-between mb-3">${steps.map((st, idx) => `<div class="nw-track-step ${idx <= currIdx ? 'done' : ''}"><div class="nw-track-dot">${idx <= currIdx ? '✓' : idx + 1}</div><small>${st}</small></div>`).join('')}</div>
        <div class="small text-muted">Customer: ${escapeHtml(o.customerName)} • Area: ${escapeHtml(o.deliveryArea)} • Total: ৳${Number(o.total).toLocaleString()}</div>
      </div>`;
    }).join('');
  },

  viewPrint(orderId) {
    if (!this.lastOrder && orderId) {
      api.get('orders/track?q=' + encodeURIComponent(orderId)).then((res) => {
        if (res.ok && res.orders[0]) { this.lastOrder = res.orders[0]; this.renderCurrentPage(); }
      });
      return `<div class="nw-card p-5 text-center">Loading invoice...</div>`;
    }
    const o = this.lastOrder;
    if (o && this.getQueryParam('autodownload') === '1') {
      setTimeout(() => window.print(), 450);
    }
    if (!o) return `<div class="nw-card p-5 text-center">Invoice not found.</div>`;
    return `
      <div class="nw-card p-4 p-md-5 mx-auto" id="print-invoice-area" style="max-width:780px;">
        <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
          <div class="d-flex align-items-center gap-2"><img src="/assets/img/logo.jpg" class="nw-logo-clean" style="width:54px;height:auto;border:none;background:transparent;padding:0;box-shadow:none;" />
            <div><h4 class="fw-bold text-success mb-0">NAWADIR BD</h4><small class="text-muted">Paduar Bazar, Cumilla & Gulistan, Dhaka</small></div></div>
          <div class="text-end"><h5 class="fw-bold mb-0">INVOICE</h5><small>Order: ${escapeHtml(o.id)}</small><br/><small>${new Date(o.createdAt).toLocaleDateString()}</small></div>
        </div>
        <div class="row mb-4 small">
          <div class="col-6"><strong>Billed To:</strong><br/>${escapeHtml(o.customerName)}<br/>${escapeHtml(o.phone)}<br/>${escapeHtml(o.address)} (${escapeHtml(o.deliveryArea)})</div>
          <div class="col-6 text-end"><strong>Payment:</strong> ${escapeHtml(o.paymentMethod)}<br/><strong>Status:</strong> ${escapeHtml(o.paymentStatus)}</div>
        </div>
        <table class="table table-bordered small"><thead class="table-light"><tr><th>Item</th><th>Qty</th><th class="text-end">Price</th><th class="text-end">Total</th></tr></thead>
          <tbody>${o.items.map((it) => `<tr><td>${escapeHtml(it.name)} ${it.variant ? '(' + escapeHtml(it.variant) + ')' : ''}</td><td>${it.qty}</td><td class="text-end">৳${it.price}</td><td class="text-end">৳${it.price * it.qty}</td></tr>`).join('')}</tbody>
        </table>
        <div class="text-end small"><div>Subtotal: ৳${o.subtotal}</div><div>Discount: -৳${o.discount || 0}</div><div>Delivery Fee: ৳${o.deliveryFee}</div><div class="fs-5 fw-bold text-success mt-1">Grand Total: ৳${o.total}</div></div>
        <div class="text-center mt-4 no-print"><button class="btn btn-dark px-4" onclick="window.print()"><i class="bi bi-printer me-1"></i> Print Now</button></div>
      </div>`;
  },

  viewContact() {
    return `
      <div class="row g-4">
        <div class="col-md-5"><div class="nw-card p-4 h-100"><h4 class="fw-bold text-success mb-3">${escapeHtml((this.data.siteSettings && (this.data.siteSettings.name || this.data.siteSettings.siteName)) || 'NAWADIR BD')} Branches</h4>
          <p class="small"><strong>Branch 1:</strong> ${escapeHtml((this.data.siteSettings && this.data.siteSettings.branch1) || 'Paduar Bazar, Cumilla, Bangladesh')}</p><p class="small"><strong>Branch 2:</strong> ${escapeHtml((this.data.siteSettings && this.data.siteSettings.branch2) || 'Gulistan, Dhaka, Bangladesh')}</p>
          <p class="small"><strong>Phone / WhatsApp:</strong> ${escapeHtml([this.data.siteSettings?.whatsapp1, this.data.siteSettings?.whatsapp2].filter(Boolean).join(' / ') || '+8801794053799')}</p><p class="small"><strong>Email:</strong> ${escapeHtml((this.data.siteSettings && this.data.siteSettings.email) || '')}</p>
        </div></div>
        <div class="col-md-7"><div class="nw-card p-4"><h4 class="fw-bold mb-3">Contact / Custom Order Request</h4>
          <form onsubmit="app.submitCustomOrder(event)"><div class="row g-3">
            <div class="col-md-6"><input required name="customerName" class="form-control" placeholder="Your Name *" /></div>
            <div class="col-md-6"><input required name="phone" class="form-control" placeholder="Phone / WhatsApp *" /></div>
            <div class="col-12"><input type="email" name="email" class="form-control" placeholder="Email Address" /></div>
            <div class="col-12"><textarea required name="details" rows="4" class="form-control" placeholder="Describe your custom order or inquiry..."></textarea></div>
            <div class="col-12"><button class="btn nw-btn-orange px-4">Send Request</button></div>
          </div></form></div></div>
      </div>`;
  },

  async submitCustomOrder(e) {
    e.preventDefault();
    const f = e.target;
    const res = await api.post('custom-orders/create', { customerName: f.customerName.value, phone: f.phone.value, email: f.email.value, details: f.details.value });
    if (res.ok) { f.reset(); showToast('Custom order / message sent!'); }
  },

  viewTerms() {
    const sections = [
      {
        num: '১', icon: 'bi-shield-check', title: 'সাধারণ শর্তাবলি',
        items: [
          '১.১. NAWADIR BD একটি অনলাইন ই-কমার্স প্ল্যাটফর্ম, যেখানে বিভিন্ন ক্যাটাগরির পণ্য কেনাবেচা করা হয়।',
          '১.২. ওয়েবসাইটে প্রদর্শিত পণ্য, মূল্য, অফার ও অন্যান্য তথ্য প্রয়োজন অনুসারে পরিবর্তন, সংশোধন বা হালনাগাদ করার অধিকার NAWADIR BD সংরক্ষণ করে।',
          '১.৩. ওয়েবসাইট ব্যবহার করার সময় গ্রাহককে অবশ্যই প্রচলিত আইন ও নিয়মনীতি মেনে চলতে হবে।'
        ]
      },
      {
        num: '২', icon: 'bi-tags', title: 'পণ্যের বিবরণ ও মূল্য',
        items: [
          '২.১. প্রতিটি পণ্যের ছবি, নাম, বিবরণ, স্পেসিফিকেশন, মূল্য ও অন্যান্য তথ্য যথাসম্ভব নির্ভুলভাবে উপস্থাপন করার চেষ্টা করা হয়।',
          '২.২. বিভিন্ন ডিভাইসের স্ক্রিন, আলো বা ফটোগ্রাফির কারণে পণ্যের রঙ ও ছবিতে সামান্য পার্থক্য দেখা যেতে পারে।',
          '২.৩. পণ্যের মূল্য, স্টক, ভেরিয়েন্ট, অফার বা স্পেসিফিকেশন পরিবর্তিত হতে পারে।',
          '২.৪. কোনো পণ্যের মূল্য বা বিবরণে অনিচ্ছাকৃত ভুল থাকলে অর্ডার নিশ্চিত করার আগে গ্রাহকের সঙ্গে যোগাযোগ করা হতে পারে।',
          '২.৫. স্টক শেষ হয়ে গেলে বা কোনো কারণে পণ্য সরবরাহ সম্ভব না হলে NAWADIR BD সংশ্লিষ্ট অর্ডার বাতিল বা সংশোধনের অধিকার রাখে। প্রয়োজনে গ্রাহককে জানানো হবে।'
        ]
      },
      {
        num: '৩', icon: 'bi-bag-check', title: 'অর্ডার ও অর্ডার নিশ্চিতকরণ',
        items: [
          '৩.১. গ্রাহক ওয়েবসাইটের মাধ্যমে পণ্য নির্বাচন করে Cart এবং Checkout সম্পন্ন করতে পারবেন।',
          '৩.২. অর্ডার করার সময় গ্রাহককে সঠিক নাম, মোবাইল নম্বর, সম্পূর্ণ ঠিকানা এবং প্রয়োজনীয় তথ্য প্রদান করতে হবে।',
          '৩.৩. অর্ডার জমা দেওয়ার পর সেটি যাচাই ও নিশ্চিত করার জন্য NAWADIR BD গ্রাহকের সঙ্গে ফোন বা WhatsApp-এর মাধ্যমে যোগাযোগ করতে পারে।',
          '৩.৪. অর্ডার জমা দেওয়া মানেই অর্ডার চূড়ান্তভাবে নিশ্চিত হওয়া নয়। স্টক, মূল্য, ঠিকানা ও অন্যান্য তথ্য যাচাইয়ের পর অর্ডার প্রসেস করা হবে।',
          '৩.৫. একই পণ্যের একাধিক অর্ডার, সন্দেহজনক অর্ডার বা ভুল তথ্যযুক্ত অর্ডার যাচাইয়ের জন্য স্থগিত বা বাতিল করা হতে পারে।',
          '৩.৬. অর্ডার প্রসেসিং শুরু হওয়ার আগে গ্রাহক অর্ডার বাতিলের অনুরোধ করতে পারবেন। প্রসেসিং বা ডেলিভারি শুরু হয়ে গেলে বাতিলের অনুরোধ গ্রহণ করা নাও হতে পারে।'
        ]
      }
    ];

    const sectionsAfter = [
      {
        num: '৬', icon: 'bi-arrow-repeat', title: 'পণ্য গ্রহণ ও রিটার্ন',
        items: [
          '৬.১. গ্রাহককে অর্ডারকৃত পণ্যের নাম, ভেরিয়েন্ট, পরিমাণ ও অন্যান্য তথ্য যাচাই করে পণ্য গ্রহণ করতে হবে।',
          '৬.২. ভুল পণ্য, ক্ষতিগ্রস্ত পণ্য বা অর্ডারের বিবরণের সঙ্গে অসামঞ্জস্য থাকলে প্রমাণসহ NAWADIR BD-এর সঙ্গে যোগাযোগ করতে হবে।',
          '৬.৩. পণ্য ফেরত, পরিবর্তন বা অর্থ ফেরতের ক্ষেত্রে সংশ্লিষ্ট পণ্যের রিটার্ন ও রিফান্ড নীতি এবং প্রযোজ্য আইন অনুসরণ করা হবে।',
          '৬.৪. ব্যবহার করা, ক্ষতিগ্রস্ত করা বা প্রয়োজনীয় আনুষঙ্গিক উপকরণ হারিয়ে ফেলা পণ্যের ক্ষেত্রে ফেরত বা পরিবর্তনের আবেদন যাচাইসাপেক্ষ হবে।',
          '৬.৫. রিটার্ন বা রিফান্ডের অনুরোধ অনুমোদনের আগে পণ্য ফেরত পাঠাবেন না। প্রথমে কাস্টমার সাপোর্টের সঙ্গে যোগাযোগ করুন।',
          '৬.৬. রিফান্ড অনুমোদিত হলে সংশ্লিষ্ট পেমেন্ট পদ্ধতি ও প্রযোজ্য প্রক্রিয়া অনুযায়ী অর্থ ফেরত দেওয়া হবে।'
        ]
      },
      {
        num: '৭', icon: 'bi-cloud-arrow-down', title: 'ডিজিটাল পণ্য ও ভেরিয়েন্ট পণ্য',
        items: [
          '৭.১. কিছু পণ্যের একাধিক রঙ, সাইজ, মডেল বা ভেরিয়েন্ট থাকতে পারে। অর্ডারের সময় সঠিক ভেরিয়েন্ট নির্বাচন করতে হবে।',
          '৭.২. ডিজিটাল পণ্যের ক্ষেত্রে পণ্য সরবরাহের পদ্ধতি, ব্যবহারবিধি ও প্রয়োজনীয় তথ্য পণ্যের বিবরণে উল্লেখ থাকবে।',
          '৭.৩. ডিজিটাল পণ্য সরবরাহ সম্পন্ন হওয়ার পর রিটার্ন বা রিফান্ডের বিষয়টি সংশ্লিষ্ট পণ্যের নীতি ও প্রযোজ্য আইন অনুযায়ী বিবেচনা করা হবে।'
        ]
      },
      {
        num: '৮', icon: 'bi-person-lock', title: 'গ্রাহকের অ্যাকাউন্ট ও ব্যক্তিগত তথ্য',
        items: [
          '৮.১. গ্রাহক নিজের অ্যাকাউন্টের লগইন তথ্য গোপন রাখবেন।',
          '৮.২. অন্যের পরিচয় ব্যবহার করে অর্ডার করা, ভুয়া অ্যাকাউন্ট তৈরি বা প্রতারণামূলক কার্যক্রম পরিচালনা করা যাবে না।',
          '৮.৩. অর্ডার সম্পন্ন, ডেলিভারি, পেমেন্ট যাচাই ও কাস্টমার সাপোর্টের প্রয়োজনে গ্রাহকের নাম, ফোন নম্বর, ঠিকানা ও অর্ডারসংক্রান্ত তথ্য ব্যবহার করা হতে পারে।',
          '৮.৪. গ্রাহকের ব্যক্তিগত তথ্য যথাযথভাবে সংরক্ষণ ও প্রয়োজনীয় কার্যক্রমে ব্যবহার করার চেষ্টা করা হবে। আইনগত বাধ্যবাধকতা বা অনুমোদিত সেবাদাতার প্রয়োজন ছাড়া ব্যক্তিগত তথ্যের অননুমোদিত ব্যবহার করা হবে না।'
        ]
      },
      {
        num: '৯', icon: 'bi-ticket-perforated', title: 'অফার, ডিসকাউন্ট ও কুপন',
        items: [
          '৯.১. ওয়েবসাইটে প্রদর্শিত অফার, কুপন ও ডিসকাউন্ট নির্দিষ্ট শর্তের অধীনে প্রযোজ্য হবে।',
          '৯.২. প্রতিটি অফারের মেয়াদ, ব্যবহারসীমা, যোগ্যতা ও অন্যান্য শর্ত প্রযোজ্য ক্ষেত্রে উল্লেখ থাকবে।',
          '৯.৩. ভুলভাবে ব্যবহার করা কুপন বা অননুমোদিত ডিসকাউন্ট বাতিল করা হতে পারে।',
          '৯.৪. পূর্বঘোষণা ছাড়া কোনো চলমান অফার বন্ধ বা পরিবর্তন করা হলে গ্রাহকের ইতোমধ্যে নিশ্চিত হওয়া অর্ডারের ক্ষেত্রে প্রযোজ্য শর্ত বিবেচনা করা হবে।'
        ]
      },
      {
        num: '১০', icon: 'bi-truck', title: 'অর্ডার ট্র্যাকিং ও কাস্টমার সাপোর্ট',
        items: [
          '১০.১. অর্ডার নম্বর বা প্রয়োজনীয় তথ্য ব্যবহার করে গ্রাহক ওয়েবসাইটে অর্ডারের বর্তমান অবস্থা যাচাই করতে পারবেন।',
          '১০.২. অর্ডার, পেমেন্ট, ডেলিভারি বা অন্যান্য সমস্যা হলে আমাদের অফিসিয়াল যোগাযোগ মাধ্যমে জানাতে হবে।',
          '১০.৩. অর্ডারের তথ্য পরিবর্তন বা সংশোধনের অনুরোধ যাচাইসাপেক্ষে গ্রহণ করা হবে।'
        ]
      },
      {
        num: '১১', icon: 'bi-lock', title: 'ওয়েবসাইটের ব্যবহার ও নিরাপত্তা',
        items: [
          '১১.১. ওয়েবসাইটের কোনো অংশ ক্ষতিগ্রস্ত করা, অননুমোদিত প্রবেশের চেষ্টা, তথ্য চুরি বা সিস্টেমে বিঘ্ন সৃষ্টি করা যাবে না।',
          '১১.২. অনুমতি ছাড়া ওয়েবসাইটের কনটেন্ট, ছবি, ডিজাইন, লোগো বা অন্যান্য উপাদান বাণিজ্যিকভাবে ব্যবহার করা যাবে না।',
          '১১.৩. প্রযুক্তিগত সমস্যা, রক্ষণাবেক্ষণ বা অনিবার্য পরিস্থিতিতে ওয়েবসাইটের কিছু সেবা সাময়িকভাবে বন্ধ থাকতে পারে।'
        ]
      },
      {
        num: '১২', icon: 'bi-balance-scale', title: 'দায়বদ্ধতা ও আইনগত বিষয়',
        items: [
          '১২.১. প্রাকৃতিক দুর্যোগ, কুরিয়ার সমস্যা, নেটওয়ার্ক বিভ্রাট বা আমাদের নিয়ন্ত্রণের বাইরে থাকা পরিস্থিতির কারণে সৃষ্ট বিলম্ব যথাসম্ভব সমাধানের চেষ্টা করা হবে।',
          '১২.২. গ্রাহক ও NAWADIR BD-এর মধ্যে কোনো বিরোধ দেখা দিলে প্রথমে আলোচনার মাধ্যমে সমাধানের চেষ্টা করা হবে।',
          '১২.৩. সকল কার্যক্রম বাংলাদেশের প্রযোজ্য আইন ও বিধিবিধান অনুসারে পরিচালিত হবে।'
        ]
      },
      {
        num: '১৩', icon: 'bi-pencil-square', title: 'শর্তাবলি পরিবর্তন',
        items: [
          'NAWADIR BD প্রয়োজন অনুসারে যেকোনো সময় এই Terms & Conditions সংশোধন, সংযোজন বা হালনাগাদ করতে পারে। সংশোধিত শর্তাবলি ওয়েবসাইটে প্রকাশের পর থেকে কার্যকর হবে।'
        ]
      }
    ];

    const renderSecCard = (s) => `
      <div class="col-md-6 fade-in-up">
        <div class="nw-card p-4 h-100 border-top border-4 border-success">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold" style="width:42px;height:42px;flex-shrink:0;">${s.num}</div>
            <h5 class="fw-bold mb-0"><i class="bi ${s.icon} text-success me-2"></i>${s.title}</h5>
          </div>
          <ul class="list-unstyled d-grid gap-2 mb-0 small text-secondary">
            ${s.items.map((it) => `<li class="d-flex gap-2"><i class="bi bi-check2-circle text-success mt-1"></i><span>${it}</span></li>`).join('')}
          </ul>
        </div>
      </div>`;

    return `
      <!-- Digital Terms Hero Banner -->
      <section class="nw-hero-slide mb-4 fade-in-up" style="background:linear-gradient(135deg,#0F172A 0%,#064E3B 60%,#0D7A3E 100%); min-height:220px;">
        <div class="row align-items-center g-3 position-relative" style="z-index:2;">
          <div class="col-lg-8">
            <span class="badge bg-warning text-dark mb-2">স্বাগতম NAWADIR BD-তে</span>
            <h2 class="fw-bold mb-2">NAWADIR BD – শর্তাবলি ও নিয়মাবলি (Terms & Conditions)</h2>
            <p class="opacity-90 mb-0">NAWADIR BD-তে কেনাকাটা করার জন্য আপনাকে ধন্যবাদ। আমাদের স্লোগান—“সেরা পণ্য, সেরা দাম, সেরা অভিজ্ঞতা।” ওয়েবসাইট ব্যবহার বা অর্ডার করার মাধ্যমে আপনি নিচের শর্তাবলি মেনে নিচ্ছেন বলে বিবেচিত হবেন।</p>
          </div>
          <div class="col-lg-4 text-lg-end">
            <div class="d-inline-block p-3 rounded-4 bg-white bg-opacity-10 border border-white border-opacity-25 text-center">
              <img src="/assets/img/logo.jpg" class="nw-logo-clean mb-2" style="width:58px;height:auto;border:none;background:transparent;padding:0;box-shadow:none;" />
              <div class="small fw-bold">Your Trusted Shopping Destination</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Sections 1, 2, 3 -->
      <div class="row g-3 mb-4">${sections.map(renderSecCard).join('')}</div>

      <!-- Section 4: Payment Methods Highlight Card -->
      <section class="nw-card p-4 mb-4 fade-in-up border-start border-4 border-warning">
        <div class="d-flex align-items-center gap-3 mb-3">
          <div class="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold" style="width:42px;height:42px;background:var(--nw-orange);">৪</div>
          <h4 class="fw-bold mb-0"><i class="bi bi-credit-card-2-front text-warning me-2"></i>পেমেন্ট পদ্ধতি (Payment Methods)</h4>
        </div>
        <div class="d-flex flex-wrap gap-2 mb-3">
          <span class="badge bg-dark px-3 py-2">Cash on Delivery (COD)</span>
          <span class="badge bg-danger px-3 py-2">bKash</span>
          <span class="badge bg-warning text-dark px-3 py-2">Nagad</span>
          <span class="badge bg-primary px-3 py-2">Rocket</span>
          <span class="badge bg-success px-3 py-2">Bank Transfer</span>
        </div>
        <ul class="list-unstyled small text-secondary d-grid gap-2 mb-0">
          <li>৪.১. অনলাইন পেমেন্ট সম্পন্ন করার পর গ্রাহককে প্রয়োজন অনুযায়ী Transaction ID বা পেমেন্টের প্রমাণ প্রদান করতে হবে।</li>
          <li>৪.২. পেমেন্ট যাচাই না হওয়া পর্যন্ত সংশ্লিষ্ট অর্ডার অপেক্ষমাণ (Pending) থাকতে পারে।</li>
          <li>৪.৩. ভুল নম্বরে বা ভুল অ্যাকাউন্টে পেমেন্ট করলে তার দায় গ্রাহককে বহন করতে হবে। পেমেন্ট করার আগে অ্যাকাউন্টের তথ্য যাচাই করুন।</li>
          <li>৪.৪. কোনো প্রতিনিধি ব্যক্তিগত নম্বর বা অ্যাকাউন্টে টাকা পাঠাতে বললে অফিসিয়াল যোগাযোগ মাধ্যমে যাচাই করে নেবেন।</li>
        </ul>
      </section>

      <!-- Section 5: Delivery Charges & Areas -->
      <section class="nw-card p-4 mb-4 fade-in-up">
        <div class="d-flex align-items-center gap-3 mb-3">
          <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold" style="width:42px;height:42px;">৫</div>
          <h4 class="fw-bold mb-0"><i class="bi bi-geo-alt-fill text-success me-2"></i>ডেলিভারি চার্জ ও ডেলিভারি এলাকা</h4>
        </div>
        <ul class="list-unstyled small text-secondary d-grid gap-2 mb-0">
          <li>৫.১. অর্ডার করার সময় ডেলিভারি চার্জসহ মোট প্রদেয় মূল্য দেখানো হবে।</li>
          <li>৫.২. ঠিকানা ভুল বা অসম্পূর্ণ হলে ডেলিভারি বিলম্বিত হতে পারে।</li>
          <li>৫.৩. কুরিয়ার সার্ভিসের পরিস্থিতি, আবহাওয়া, যোগাযোগব্যবস্থা বা অনিবার্য কারণে ডেলিভারিতে বিলম্ব হতে পারে।</li>
          <li>৫.৪. পণ্য গ্রহণের সময় গ্রাহককে পণ্যের প্যাকেজ ও বাহ্যিক অবস্থা যাচাই করার পরামর্শ দেওয়া হচ্ছে।</li>
          <li>৫.৫. কুরিয়ার বা ডেলিভারি সংক্রান্ত কোনো সমস্যা হলে দ্রুত আমাদের কাস্টমার সাপোর্টে যোগাযোগ করতে হবে।</li>
        </ul>
      </section>

      <!-- Sections 6 to 13 -->
      <div class="row g-3 mb-4">${sectionsAfter.map(renderSecCard).join('')}</div>

      <!-- Section 14: Contact & Branches -->
      <section class="nw-card p-4 fade-in-up" style="background:linear-gradient(135deg,#ECFDF5 0%,#FFFFFF 100%);">
        <div class="d-flex align-items-center gap-3 mb-3">
          <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold" style="width:42px;height:42px;">১৪</div>
          <div>
            <h4 class="fw-bold mb-0">যোগাযোগ — NAWADIR BD</h4>
            <small class="text-muted">অর্ডার, পেমেন্ট, ডেলিভারি, রিটার্ন বা অন্য যেকোনো প্রয়োজনে আমাদের সঙ্গে যোগাযোগ করুন</small>
          </div>
        </div>
        <div class="row g-3 align-items-center">
          <div class="col-md-6 small d-grid gap-2">
            <div><i class="bi bi-telephone text-success me-2"></i><strong>WhatsApp:</strong> ${escapeHtml([this.data.siteSettings?.whatsapp1, this.data.siteSettings?.whatsapp2].filter(Boolean).join(' / ') || '+8801794053799')}</div>
            <div><i class="bi bi-envelope text-danger me-2"></i><strong>Email:</strong> ${escapeHtml((this.data.siteSettings && this.data.siteSettings.email) || '')}</div>
            <div><i class="bi bi-geo-alt text-success me-2"></i><strong>Branch 1:</strong> ${escapeHtml((this.data.siteSettings && this.data.siteSettings.branch1) || 'Paduar Bazar, Cumilla, Bangladesh')}</div>
            <div><i class="bi bi-geo-alt text-success me-2"></i><strong>Branch 2:</strong> ${escapeHtml((this.data.siteSettings && this.data.siteSettings.branch2) || 'Gulistan, Dhaka, Bangladesh')}</div>
          </div>
          <div class="col-md-6 text-md-end">
            <div class="fw-bold text-success fs-5 mb-2">সেরা পণ্য, সেরা দাম, সেরা অভিজ্ঞতা।</div>
            <p class="small text-muted mb-3">আপনার বিশ্বাস ও সহযোগিতার জন্য ধন্যবাদ। — <strong>${escapeHtml((this.data.siteSettings && (this.data.siteSettings.name || this.data.siteSettings.siteName)) || 'NAWADIR BD')} – Your Trusted Shopping Destination.</strong></p>
            <a href="/contact.html" class="btn nw-btn-orange btn-sm">Contact Page</a>
          </div>
        </div>
      </section>`;
  },

  viewAuth(mode = 'login') {
    return `
      <div class="nw-card p-4 mx-auto" style="max-width:460px;">
        <ul class="nav nav-pills nav-fill mb-3">
          <li class="nav-item"><a class="nav-link ${mode === 'login' ? 'active bg-success' : ''}" href="/login.html?mode=login">Login</a></li>
          <li class="nav-item"><a class="nav-link ${mode === 'register' ? 'active bg-success' : ''}" href="/login.html?mode=register">Register</a></li>
          <li class="nav-item"><a class="nav-link ${mode === 'reset' ? 'active bg-success' : ''}" href="/login.html?mode=reset">Reset Password</a></li>
        </ul>
        ${mode === 'reset' ? `
          <div class="mb-3">
            <label class="form-label small fw-bold">Registered Email *</label>
            <div class="input-group">
              <input type="email" id="reset-email" class="form-control" placeholder="Enter your email" />
              <button class="btn nw-btn-green" type="button" onclick="app.sendPasswordResetCode(document.getElementById('reset-email').value)">Send Code</button>
            </div>
          </div>
          <form onsubmit="app.submitPasswordResetByCode(event, document.getElementById('reset-email').value)">
            <div class="mb-3"><label class="form-label small fw-bold">6-Digit Email Code</label><input required name="code" class="form-control" placeholder="Enter code from email" /></div>
            <div class="mb-3"><label class="form-label small fw-bold">New Password</label><input required type="password" name="newPassword" minlength="6" class="form-control" /></div>
            <button class="btn nw-btn-orange w-100 fw-bold">Reset Password</button>
          </form>
        ` : `
          <form onsubmit="app.handleCustomerAuth(event, '${mode}')">
            ${mode === 'register' ? `<div class="mb-3"><label class="form-label small fw-bold">Full Name *</label><input required name="name" class="form-control" /></div>
            <div class="mb-3"><label class="form-label small fw-bold">Phone *</label><input required name="phone" class="form-control" /></div>` : ''}
            ${mode === "register" ? `<div class="mb-3"><label class="form-label small fw-bold">Email * (Required for password recovery)</label><input required type="email" name="email" class="form-control" /></div>` : `<div class="mb-3"><label class="form-label small fw-bold">Email or Mobile Number *</label><input required type="text" name="email" class="form-control" placeholder="Email বা 01XXXXXXXXX" /></div>`}
            <div class="mb-3"><label class="form-label small fw-bold">Password *</label><input required type="password" name="password" minlength="6" class="form-control" /></div>
            <button class="btn nw-btn-orange w-100 fw-bold">${mode === 'login' ? 'Login' : 'Create Account'}</button>
          </form>
        `}
      </div>`;
  },

  async sendPasswordResetCode(email) {
    if (!email) return showToast('Please enter your email address', 'warning');
    const res = await api.post('auth/send-reset-code', { email });
    if (res.ok) {
      showToast(res.message || 'ভেরিফিকেশন কোড আপনার ইমেইলে পাঠানো হয়েছে।', 'success');
    } else showToast(res.error || 'Failed to send code', 'danger');
  },

  async submitPasswordResetByCode(e, email) {
    e.preventDefault();
    const f = e.target;
    const res = await api.post('auth/reset-password-code', { email, code: f.code.value, newPassword: f.newPassword.value });
    if (res.ok) {
      showToast(res.message);
      f.reset();
    } else showToast(res.error || 'Failed to reset password', 'danger');
  },

  async changePasswordWithOld(e) {
    e.preventDefault();
    const f = e.target;
    const res = await api.put('customer/password', { oldPassword: f.oldPassword.value, newPassword: f.newPassword.value });
    if (res.ok) {
      showToast(res.message);
      f.reset();
    } else showToast(res.error || 'Failed to update password', 'danger');
  },

  async handleCustomerAuth(e, mode) {
    e.preventDefault();
    const f = e.target;
    const payload = mode === 'login' ? { identifier: f.email.value, email: f.email.value, password: f.password.value } : { name: f.name.value, phone: f.phone.value, email: f.email.value, password: f.password.value };
    const res = await api.post(mode === 'login' ? 'auth/login' : 'auth/register', payload);
    
    if (res.ok) window.location.href = '/customer.html';
    else showToast(res.error || 'Authentication failed', 'danger');
  },

  async renderCustomerPanel(tab = 'dashboard') {
    const root = document.getElementById('app-root');
    if (!this.data.customer) { window.location.replace('/login.html?next=' + encodeURIComponent(window.location.pathname + window.location.search)); return; }
    const ordRes = await api.get('customer/orders');
    const orders = ordRes.ok ? ordRes.orders : [];
    const totalSpent = orders.reduce((s, o) => s + Number(o.total || 0), 0);

    root.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-3"><div class="nw-panel-sidebar">
          <h6 class="fw-bold text-white mb-3">${escapeHtml(this.data.customer.name)}</h6>
          <nav class="nav flex-column">
            <a class="nav-link ${tab === 'dashboard' ? 'active' : ''}" href="/customer.html?tab=dashboard"><span><i class="bi bi-speedometer2 me-2"></i>Digital Dashboard</span></a>
            <a class="nav-link ${tab === 'orders' ? 'active' : ''}" href="/customer.html?tab=orders"><span><i class="bi bi-bag-check me-2"></i>Orders (${orders.length})</span></a>
            <a class="nav-link" href="/cart.html"><span><i class="bi bi-cart3 me-2"></i>Cart</span></a>
            <a class="nav-link" href="/favourites.html"><span><i class="bi bi-heart me-2"></i>Favourite</span></a>
            <a class="nav-link" href="/support.html"><span><i class="bi bi-chat-dots me-2"></i>Live Support</span></a>
            <a class="nav-link ${tab === 'settings' ? 'active' : ''}" href="/customer.html?tab=settings"><span><i class="bi bi-gear me-2"></i>Settings</span></a>
            <a class="nav-link text-danger mt-3" onclick="api.post('auth/logout').then(()=>{window.location.href='/index.html';})"><span><i class="bi bi-box-arrow-left me-2"></i>Logout</span></a>
          </nav></div></div>
        <div class="col-lg-9">
          ${tab === 'dashboard' ? `<div class="row g-3 mb-4">
            <div class="col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${orders.length}">0</div><div class="small">Total Orders</div></div></div>
            <div class="col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${totalSpent}" data-prefix="৳">0</div><div class="small">Total Spent</div></div></div>
            <div class="col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${(this.data.favourites || []).length}">0</div><div class="small">Saved Favourites</div></div></div>
          </div>` : ''}
          ${tab === 'orders' || tab === 'dashboard' ? `<div class="nw-card p-4"><h5 class="fw-bold mb-3">My Orders</h5>
            <div class="table-responsive"><table class="table table-sm"><thead><tr><th>Order ID</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>
              ${orders.map((o) => `<tr><td>${escapeHtml(o.id)}</td><td>৳${o.total}</td><td><span class="badge bg-success">${escapeHtml(o.status)}</span></td><td><a href="/track.html?order=${encodeURIComponent(o.id)}" class="btn btn-xs btn-outline-dark">Track</a></td></tr>`).join('') || '<tr><td colspan="4" class="text-muted">No orders yet.</td></tr>'}
            </tbody></table></div></div>` : ''}
          ${tab === 'settings' ? `
            <div class="nw-card p-4 mb-4"><h5 class="fw-bold mb-3">Profile Settings</h5>
              <form onsubmit="app.saveCustomerProfile(event)"><div class="row g-3">
                <div class="col-md-4"><label class="form-label small fw-bold">Name</label><input name="name" class="form-control" value="${escapeHtml(this.data.customer.name)}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Email</label><input readonly class="form-control bg-light" value="${escapeHtml(this.data.customer.email)}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Phone</label><input name="phone" class="form-control" value="${escapeHtml(this.data.customer.phone)}" /></div>
                <div class="col-12"><label class="form-label small fw-bold">Address</label><input name="address" class="form-control" value="${escapeHtml(this.data.customer.address)}" /></div>
                <div class="col-12"><button class="btn nw-btn-orange">Save Profile</button></div>
              </div></form>
            </div>
            <div class="row g-3">
              <div class="col-md-6">
                <div class="nw-card p-4 h-100">
                  <h6 class="fw-bold mb-3"><i class="bi bi-key me-1 text-success"></i>Change Password (Old Password)</h6>
                  <form onsubmit="app.changePasswordWithOld(event)">
                    <div class="mb-2"><label class="form-label small">Old Password</label><input required type="password" name="oldPassword" class="form-control form-control-sm" /></div>
                    <div class="mb-3"><label class="form-label small">New Password</label><input required type="password" name="newPassword" minlength="6" class="form-control form-control-sm" /></div>
                    <button class="btn nw-btn-green btn-sm w-100">Update Password</button>
                  </form>
                </div>
              </div>
              <div class="col-md-6">
                <div class="nw-card p-4 h-100">
                  <h6 class="fw-bold mb-3"><i class="bi bi-envelope-check me-1 text-primary"></i>Change Password via Email Code</h6>
                  <div class="input-group input-group-sm mb-2">
                    <input type="email" id="cust-reset-email" class="form-control" value="${escapeHtml(this.data.customer.email)}" placeholder="রেজিস্টার্ড ইমেইল লিখুন" />
                    <button type="button" class="btn btn-outline-primary" onclick="app.sendPasswordResetCode(document.getElementById('cust-reset-email').value)">Send OTP</button>
                  </div>
                  <form onsubmit="app.submitPasswordResetByCode(event, document.getElementById('cust-reset-email').value)">
                    <div class="mb-2"><input required name="code" class="form-control form-control-sm" placeholder="Enter 6-digit code" /></div>
                    <div class="mb-3"><input required type="password" name="newPassword" minlength="6" class="form-control form-control-sm" placeholder="New Password" /></div>
                    <button class="btn nw-btn-orange btn-sm w-100">Verify Code & Change Password</button>
                  </form>
                </div>
              </div>
            </div>` : ''}
        </div>
      </div>`;
    setTimeout(animateDigitalCounters, 50);
  },

  async saveCustomerProfile(e) {
    e.preventDefault();
    const f = e.target;
    const res = await api.put('customer/profile', { name: f.name.value, phone: f.phone.value, address: f.address.value });
    if (res.ok) { this.data.customer = res.customer; showToast('Profile updated!'); }
  },

  view404() {
    return `<div class="nw-card p-5 text-center"><h1 class="display-1 fw-bold" style="color:var(--nw-orange);">404</h1><h4>Page Not Found</h4><a href="/index.html" class="btn nw-btn-orange mt-3">Back to Home</a></div>`;
  }
};

document.addEventListener('DOMContentLoaded', () => app.init());
