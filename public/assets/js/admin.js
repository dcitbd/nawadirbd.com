/**
 * NAWADIR BD - Complete Upgraded Admin Panel
 * Covers all 19 Admin Modules: Dashboard, Products (Click-to-Expand Variants, Digital URL),
 * Add/Edit Product, CSV/Sheets Bulk Add, Brands, Categories (On-click Sub & Child Categories),
 * Variants, Banners, Popups (Size Management), Orders + Add Order Page, Incomplete Orders (1-Click Convert),
 * Custom Orders + Add Custom Order Page, Customers, Report Center (60/page + Isolated List Print),
 * Admin & Workers, Site Settings, Payment Methods, Delivery Areas, Coupons, Reviews & Logs.
 */
const adminPanel = {
  overview: {
    ads: [], landingPages: [], orders: [], incompleteOrders: [], customOrders: [], customers: [],
    reviews: [], admins: [], workers: [], workHistory: [], expenses: [], blockedNumbers: [], blockedIps: [], oldBlocks: [], logs: []
  },
  overviewLoaded: false,
  currentTab: 'dashboard',
  sidebarMini: (() => { try { return sessionStorage.getItem('nw_admin_sidebar_mini') === '1'; } catch(_) { return false; } })(),
  editingProductId: null,
  editingIds: {},
  expandedProducts: {},
  expandedCatId: null,
  expandedSubKey: null,
  productVariantsDraft: [],
  lpViewMode: 'card',
  lpEditingId: null,
  lpDraftGallery: [],
  lpDraftSelectedProducts: [],
  lpProductSearch: '',
  lpDraftHeroImage: '',
  supportConversations: [],
  supportActiveEmail: '',
  supportPollTimer: null,
  supportAttachedImage: '',
  supportAttachedProduct: null,
  filters: {
    products: { search: '', pill: 'all' },
    brands: { search: '', pill: 'all' },
    categories: { search: '', pill: 'all' },
    variants: { search: '', pill: 'all' },
    banners: { search: '', pill: 'all' },
    ads: { search: '', pill: 'all' },
    landingPages: { search: '', pill: 'all' },
    popups: { search: '', pill: 'all' },
    orders: { search: '', pill: 'all' },
    incomplete: { search: '', pill: 'all' },
    customOrders: { search: '', pill: 'all' },
    customers: { search: '', pill: 'all' },
    reviews: { search: '', pill: 'all' },
    team: { search: '', pill: 'all' },
    payments: { search: '', pill: 'all' },
    delivery: { search: '', pill: 'all' }
  },
  reportState: { period: 'all', page: 1, perPage: 60 },
  orderBuilder: { search: '', items: [], discount: 0, deliveryFee: 90, isCustom: false },

  getTabLabel(tab) {
    const map = {
      'dashboard': 'Digital Dashboard',
      'products': 'Products List',
      'add-product': 'Add / Edit Product',
      'brands': 'Brand Management',
      'categories': 'Category Management',
      'variants': 'Variant Management',
      'banners': 'Banner Management',
      'ads': 'Ads Management',
      'landing-pages': 'Landing Pages',
      'live-support': 'Live Support',
      'popups': 'Popup Management',
      'orders': 'Orders List',
      'add-order': 'Add New Order',
      'incomplete-orders': 'Incomplete Orders',
      'custom-orders': 'Custom Orders List',
      'add-custom-order': 'Add Custom Order',
      'customers': 'Customers List',
      'reviews': 'Customer Reviews',
      'reports': 'Report Center',
      'admins': 'Admin & Workers',
      'workers': 'Workers Directory',
      'work-history': 'Work History',
      'site-settings': 'Site Settings',
      'payment-settings': 'Payment Methods',
      'delivery-settings': 'Delivery Area & Fee',
      'coupon-settings': 'Offers & Coupons',
      'profile': 'Profile Update',
      'expenses': 'Expense Management',
      'number-block': 'Number Block',
      'fraud-check': 'Fraud Check',
      'ip-block': 'IP Block',
      'old-block-list': 'Old Block List',
      'logs': 'System Logs'
    };
    return map[tab] || 'Dashboard';
  },

  buildSidebarNav(tab, res, isDrawer = false) {
    const prodTabs = ['products', 'add-product', 'brands', 'categories', 'variants'];
    const orderTabs = ['orders', 'add-order', 'incomplete-orders', 'custom-orders', 'add-custom-order', 'customers'];
    const marketingTabs = ['banners', 'ads', 'landing-pages', 'popups', 'coupon-settings'];
    const supportTabs = ['reviews', 'live-support'];
    const blockTabs = ['number-block', 'fraud-check', 'ip-block', 'old-block-list'];
    const teamTabs = ['admins', 'workers', 'work-history'];
    const settingTabs = ['site-settings', 'payment-settings', 'delivery-settings', 'profile', 'logs'];
    const pfx = isDrawer ? 'mob-' : 'desk-';
    const pendingReviews = (res.reviews || []).filter((r) => !r.approved).length;
    const pendingOrders = (res.orders || []).filter((o) => o.status === 'Pending').length;

    return `
      <div class="nw-admin-brand">
        <div class="d-flex align-items-center gap-2">
          <img src="/assets/img/logo.jpg" alt="NAWADIR" class="nw-admin-logo nw-logo-clean" />
          <div class="nw-admin-brand-text">
            <div class="fw-bold text-white lh-1">NAWADIR <span style="color:#FF6B00;">ADMIN</span></div>
            <small class="text-success" style="font-size:0.7rem;">${escapeHtml(res.storageEngine || 'Cloudflare Sync')}</small>
          </div>
        </div>
        <span class="badge bg-success-subtle text-success border border-success-subtle">LIVE</span>
      </div>

      <nav class="nav flex-column nw-admin-nav">
        ${this.navItem('dashboard', 'bi-speedometer2', 'Digital Dashboard', isDrawer)}

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-products" aria-expanded="${prodTabs.includes(tab)}">
          <span><i class="bi bi-box-seam me-2 text-warning"></i><span class="nw-nav-label">Products &amp; Catalog</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${prodTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-products">
          ${this.navItem('products', 'bi-list-ul', 'Product', isDrawer)}
          ${this.navItem('add-product', 'bi-plus-circle', 'Add / Edit Product', isDrawer)}
          ${this.navItem('brands', 'bi-award', 'Brand Management', isDrawer)}
          ${this.navItem('categories', 'bi-diagram-3', 'Category Management', isDrawer)}
          ${this.navItem('variants', 'bi-sliders', 'Variant Management', isDrawer)}
        </div>

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-orders" aria-expanded="${orderTabs.includes(tab)}">
          <span><i class="bi bi-cart-check me-2 text-info"></i><span class="nw-nav-label">Orders &amp; Customers</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${orderTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-orders">
          ${this.navItem('orders', 'bi-bag-check', `Orders List${pendingOrders ? ` <span class="badge bg-warning text-dark ms-1">${pendingOrders}</span>` : ''}`, isDrawer)}
          ${this.navItem('add-order', 'bi-bag-plus', 'Add New Order', isDrawer)}
          ${this.navItem('incomplete-orders', 'bi-hourglass-split', 'Incomplete Orders', isDrawer)}
          ${this.navItem('custom-orders', 'bi-stars', 'Custom Orders List', isDrawer)}
          ${this.navItem('customers', 'bi-people', 'Customers List', isDrawer)}
        </div>

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-marketing" aria-expanded="${marketingTabs.includes(tab)}">
          <span><i class="bi bi-megaphone me-2 text-warning"></i><span class="nw-nav-label">Marketing &amp; Design</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${marketingTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-marketing">
          ${this.navItem('banners', 'bi-images', 'Banner Management', isDrawer)}
          ${this.navItem('ads', 'bi-badge-ad', 'Ads Management', isDrawer)}
          ${this.navItem('landing-pages', 'bi-window-sidebar', 'Landing Pages', isDrawer)}
          ${this.navItem('popups', 'bi-window-stack', 'Popup Management', isDrawer)}
          ${this.navItem('coupon-settings', 'bi-ticket-perforated', 'Offers &amp; Coupons', isDrawer)}
        </div>

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-support" aria-expanded="${supportTabs.includes(tab)}">
          <span><i class="bi bi-headset me-2 text-success"></i><span class="nw-nav-label">Customer Support</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${supportTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-support">
          ${this.navItem('reviews', 'bi-chat-quote', `Reviews${pendingReviews ? ` <span class="badge bg-warning text-dark ms-1">${pendingReviews}</span>` : ''}`, isDrawer)}
          ${this.navItem('live-support', 'bi-chat-dots-fill', 'Live Support', isDrawer)}
        </div>

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-blocking" aria-expanded="${blockTabs.includes(tab)}">
          <span><i class="bi bi-shield-x me-2 text-danger"></i><span class="nw-nav-label">Blocking</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${blockTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-blocking">
          ${this.navItem('number-block', 'bi-telephone-x', 'Number Block', isDrawer)}
          ${this.navItem('fraud-check', 'bi-shield-exclamation', 'Fraud Check', isDrawer)}
          ${this.navItem('ip-block', 'bi-router', 'IP Block', isDrawer)}
          ${this.navItem('old-block-list', 'bi-archive', 'Old Block List', isDrawer)}
        </div>

        ${this.navItem('reports', 'bi-file-earmark-bar-graph', 'Report Center', isDrawer)}

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-team" aria-expanded="${teamTabs.includes(tab)}">
          <span><i class="bi bi-person-badge me-2 text-success"></i><span class="nw-nav-label">Admin &amp; Workers</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${teamTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-team">
          ${this.navItem('admins', 'bi-shield-check', 'Admin &amp; Workers List', isDrawer)}
          ${this.navItem('workers', 'bi-people-fill', 'Workers Directory', isDrawer)}
          ${this.navItem('work-history', 'bi-clock-history', 'Work History', isDrawer)}
        </div>

        <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#${pfx}grp-settings" aria-expanded="${settingTabs.includes(tab)}">
          <span><i class="bi bi-gear me-2 text-light"></i><span class="nw-nav-label">Settings</span></span>
          <i class="bi bi-chevron-down small"></i>
        </button>
        <div class="collapse ${settingTabs.includes(tab) ? 'show' : ''} nw-sidebar-sublist" id="${pfx}grp-settings">
          ${this.navItem('site-settings', 'bi-globe', 'Site Settings', isDrawer)}
          ${this.navItem('payment-settings', 'bi-credit-card', 'Payment Methods', isDrawer)}
          ${this.navItem('delivery-settings', 'bi-truck', 'Delivery Area &amp; Fee', isDrawer)}
          ${this.navItem('profile', 'bi-person-gear', 'Profile Update', isDrawer)}
          ${this.navItem('logs', 'bi-terminal', 'System Logs', isDrawer)}
        </div>

        <a class="nav-link text-danger mt-3" onclick="adminPanel.logout()"><span><i class="bi bi-box-arrow-left me-2"></i><span class="nw-nav-label">Logout</span></span></a>
      </nav>`;
  },

  toggleSidebarMode() {
    this.sidebarMini = !this.sidebarMini;
    try { sessionStorage.setItem('nw_admin_sidebar_mini', this.sidebarMini ? '1' : '0'); } catch (_) {}
    const ws = document.querySelector('.nw-admin-workspace');
    if (ws) ws.classList.toggle('sidebar-mini', this.sidebarMini);
  },

  async render(tab = 'dashboard', forceRefresh = false) {
    this.currentTab = tab;
    try {
      const targetUrl = '/admin.html?tab=' + encodeURIComponent(tab);
      if (window.location.pathname.endsWith('/admin.html') && (window.location.pathname + window.location.search) !== targetUrl) {
        window.history.replaceState({ tab }, '', targetUrl);
      }
    } catch (_) {}
    const root = document.getElementById('app-root');
    if (!root) return;
    if (!app.data.admin) {
      root.innerHTML = `<div class="container py-5">${this.viewLogin()}</div>`;
      return;
    }

    if (!this.overviewLoaded || forceRefresh) {
      const res = await api.get('admin/overview');
      if (!res || !res.ok) {
        app.data.admin = null;
        this.overviewLoaded = false;
        root.innerHTML = `<div class="container py-5">${this.viewLogin()}</div>`;
        return;
      }
      this.overview = res;
      this.overviewLoaded = true;
    } else {
      // Background sync so tab switches feel instant while staying fresh
      api.get('admin/overview').then((res) => {
        if (res && res.ok) this.overview = res;
      }).catch(() => {});
    }

    const res = this.overview;
    const adminName = (app.data.admin && (app.data.admin.name || app.data.admin.email)) || 'Admin';

    root.innerHTML = `
      <div class="nw-admin-workspace ${this.sidebarMini ? 'sidebar-mini' : ''}">
        <aside class="nw-admin-sidebar d-none d-lg-flex flex-column no-print">
          ${this.buildSidebarNav(tab, res, false)}
        </aside>

        <div class="nw-admin-main">
          <header class="nw-admin-topbar no-print">
            <div class="d-flex align-items-center gap-2 min-w-0">
              <button type="button" class="btn btn-outline-secondary btn-sm d-none d-lg-inline-flex align-items-center" onclick="adminPanel.toggleSidebarMode()" title="সাইডবার আইকন / ফুল মোড">
                <i class="bi ${this.sidebarMini ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}"></i>
              </button>
              <button class="btn btn-outline-secondary btn-sm d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#adminMobileDrawer" aria-label="Menu">
                <i class="bi bi-list fs-5"></i>
              </button>
              <div class="min-w-0">
                <div class="fw-bold text-dark text-truncate">${escapeHtml(this.getTabLabel(tab))}</div>
                <div class="small text-muted d-none d-sm-block" style="font-size:0.72rem;">NAWADIR BD Management Portal</div>
              </div>
            </div>
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="btn btn-light border btn-sm" onclick="adminPanel.render('${tab}', true)" title="Sync Latest Data">
                <i class="bi bi-arrow-clockwise"></i><span class="d-none d-md-inline ms-1">Sync</span>
              </button>
              <a href="/index.html" target="_blank" class="btn btn-outline-success btn-sm">
                <i class="bi bi-box-arrow-up-right"></i><span class="d-none d-md-inline ms-1">Store</span>
              </a>
              <span class="badge bg-dark-subtle text-dark border d-none d-md-inline-flex align-items-center gap-1 py-2 px-2">
                <i class="bi bi-person-check-fill text-success"></i>${escapeHtml(adminName)}
              </span>
              <button type="button" class="btn btn-outline-danger btn-sm d-none d-sm-inline-flex" onclick="adminPanel.logout()" title="Logout">
                <i class="bi bi-box-arrow-right"></i>
              </button>
            </div>
          </header>

          <div class="nw-admin-content">
            <div class="nw-admin-panel-card p-3 p-md-4 fade-in-up">${this.renderTabContent(tab)}</div>
          </div>
        </div>
      </div>

      <div class="offcanvas offcanvas-start bg-dark text-white no-print" tabindex="-1" id="adminMobileDrawer" style="width:280px;">
        <div class="offcanvas-header border-bottom border-secondary py-2">
          <span class="fw-bold small text-uppercase text-white-50">Navigation</span>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
        </div>
        <div class="offcanvas-body p-3">
          ${this.buildSidebarNav(tab, res, true)}
        </div>
      </div>`;
    setTimeout(animateDigitalCounters, 50);
  },

  navItem(id, icon, label, isDrawer = false) {
    const dismissAttr = isDrawer ? 'data-bs-dismiss="offcanvas"' : '';
    return `<a href="/admin.html?tab=${encodeURIComponent(id)}" class="nav-link ${this.currentTab === id ? 'active' : ''}" ${dismissAttr} title="${escapeHtml(String(label).replace(/<[^>]+>/g, ''))}" onclick="event.preventDefault(); adminPanel.render('${id}');"><span><i class="bi ${icon} me-2"></i><span class="nw-nav-label">${label}</span></span></a>`;
  },

  viewLogin() {
    return `
      <div class="nw-card p-4 p-md-5 mx-auto" style="max-width:440px;">
        <div class="text-center mb-4">
          <img src="/assets/img/logo.jpg" class="nw-logo-clean mb-2" style="width:68px;height:auto;border:none;background:transparent;padding:0;box-shadow:none;" />
          <h4 class="fw-bold text-success mb-0">Admin Panel Login</h4>
          <small class="text-muted">NAWADIR BD Management Portal</small>
        </div>
        <form onsubmit="adminPanel.login(event)">
          <div class="mb-3"><label class="form-label small fw-bold">Admin Email</label><input required type="email" name="email" class="form-control" value="abdullahsaymon2@gmail.com" /></div>
          <div class="mb-3"><label class="form-label small fw-bold">Password</label><input required type="password" name="password" class="form-control" placeholder="Enter Admin Password" /></div>
          <button class="btn nw-btn-green w-100 py-2 fw-bold">Sign In to Dashboard</button>
        </form>
      </div>`;
  },

  async login(e) {
    e.preventDefault();
    const f = e.target;
    const res = await api.post('admin/login', { email: f.email.value, password: f.password.value });
    if (res && res.ok) {
      try { sessionStorage.setItem('nw_admin_tab_active', '1'); } catch (_) {}
      await app.refreshBootstrap();
      if (window.location.pathname.includes('admin-login')) {
        window.location.href = '/admin.html';
      } else {
        this.render('dashboard');
      }
    } else {
      showToast((res && res.error) || 'Invalid credentials', 'danger');
    }
  },

  async logout() {
    try { sessionStorage.removeItem('nw_admin_tab_active'); } catch (_) {}
    await api.post('admin/logout');
    app.data.admin = null;
    this.overviewLoaded = false;
    window.location.href = '/admin-login.html';
  },

  renderTabContent(tab) {
    switch (tab) {
      case 'dashboard': return this.tabDashboard();
      case 'products': return this.tabProducts();
      case 'add-product': return this.tabAddProduct();
      case 'brands': return this.tabBrands();
      case 'categories': return this.tabCategories();
      case 'variants': return this.tabVariants();
      case 'banners': return this.tabBanners();
      case 'ads': return this.tabAds();
      case 'landing-pages': return this.tabLandingPages();
      case 'live-support': return this.tabLiveSupport();
      case 'popups': return this.tabPopups();
      case 'orders': return this.tabOrders();
      case 'add-order': return this.tabOrderBuilder(false);
      case 'incomplete-orders': return this.tabIncompleteOrders();
      case 'custom-orders': return this.tabCustomOrders();
      case 'add-custom-order': return this.tabOrderBuilder(true);
      case 'customers': return this.tabCustomers();
      case 'reviews': return this.tabReviews();
      case 'reports': return this.tabReports();
      case 'admins': return this.tabTeam('admins');
      case 'workers': return this.tabTeam('workers');
      case 'work-history': return this.tabWorkHistory();
      case 'site-settings': return this.tabSiteSettings();
      case 'payment-settings': return this.tabPaymentSettings();
      case 'delivery-settings': return this.tabDeliverySettings();
      case 'coupon-settings': return this.tabCoupons();
      case 'profile': return this.tabProfile();
      case 'expenses': return this.tabExpenses();
      case 'number-block': return this.tabBlocking('number');
      case 'fraud-check': return this.tabFraudCheck();
      case 'ip-block': return this.tabBlocking('ip');
      case 'old-block-list': return this.tabBlocking('old');
      case 'logs': return this.tabLogs();
      default: return this.tabDashboard();
    }
  },

  copyText(text, label = 'Copied') {
    const val = String(text || '');
    if (!val) { showToast('Nothing to copy', 'warning'); return; }
    const done = () => showToast(`${label}: ${val}`, 'info');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(done).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = val; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (_) {}
        ta.remove();
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = val; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (_) {}
      ta.remove();
    }
  },

  copyBtn(value, label = 'Copied') {
    const safe = escapeHtml(String(value || '')).replace(/'/g, '&#39;');
    const safeLbl = escapeHtml(label).replace(/'/g, '&#39;');
    return `<button type="button" class="nw-copy-btn" title="Copy ${safeLbl}" onclick="event.stopPropagation(); adminPanel.copyText(this.dataset.copyVal, '${safeLbl}')" data-copy-val="${safe}"><i class="bi bi-copy"></i></button>`;
  },

  slugify(str) {
    return String(str || '').toLowerCase().trim().replace(/[^a-z0-9\u0980-\u09FF]+/g, '-').replace(/^-+|-+$/g, '');
  },

  renderFilterPills(key, pills, onSelectTab) {
    const active = (this.filters[key] && this.filters[key].pill) || 'all';
    return `
      <div class="d-flex flex-wrap gap-2 mb-3">
        ${pills.map((p) => `
          <button type="button" class="nw-filter-pill ${active === p.id ? 'active' : ''}" onclick="adminPanel.setFilterPill('${key}', '${p.id}', '${onSelectTab}')">
            <span>${escapeHtml(p.label)}</span>
            <span class="badge ${active === p.id ? 'bg-white text-success' : 'bg-light text-dark border'} rounded-pill" data-count="${p.count}">${p.count}</span>
          </button>`).join('')}
      </div>`;
  },

  setFilterPill(key, pill, tab) {
    if (!this.filters[key]) this.filters[key] = { search: '', pill: 'all' };
    this.filters[key].pill = pill;
    if (String(pill).toLowerCase() === 'all') {
      this.filters[key].search = '';
      this.render(tab, key === 'orders');
      return;
    }
    this.render(tab);
  },

  setFilterSearch(key, val, tab) {
    if (!this.filters[key]) this.filters[key] = { search: '', pill: 'all' };
    this.filters[key].search = val || '';
    this.render(tab);
  },

  // ==================== 1. DIGITAL DASHBOARD ====================
  tabDashboard() {
    const orders = this.overview.orders || [];
    const products = app.data.products || [];
    const customers = this.overview.customers || [];
    const incomplete = this.overview.incompleteOrders || [];
    const customOrders = this.overview.customOrders || [];
    const expenses = this.overview.expenses || [];
    const admins = this.overview.admins || [];
    const workers = this.overview.workers || [];

    const totalRev = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const paidRev = orders.filter((o) => String(o.paymentStatus || '').toLowerCase() === 'paid').reduce((s, o) => s + Number(o.total || 0), 0);
    const pendingOrd = orders.filter((o) => String(o.status || '').toLowerCase() === 'pending').length;
    const pendingProcess = orders.filter((o) => ['pending process', 'processing', 'confirmed'].includes(String(o.status || '').toLowerCase())).length;
    const returnedOrd = orders.filter((o) => ['returned', 'return'].includes(String(o.status || '').toLowerCase())).length;
    const totalExpense = expenses.reduce((s, ex) => s + Number(ex.amount || 0), 0);
    const totalUsers = customers.length + admins.length + workers.length;
    const lowStock = products.filter((p) => p.type !== 'digital' && Number(p.stock || 0) <= 5);

    const statusLabels = ['Pending', 'Pending Process', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Returned', 'Cancelled'];
    const statusColors = ['#f59e0b', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#10b981', '#ec4899', '#ef4444'];
    const statusData = statusLabels.map((lbl, i) => ({
      label: lbl,
      count: orders.filter((o) => String(o.status || '').trim().toLowerCase() === lbl.toLowerCase()).length,
      color: statusColors[i]
    }));
    const maxCount = Math.max(1, ...statusData.map((d) => d.count));
    const chartW = 760, chartH = 220, padL = 40, padR = 20, padT = 24, padB = 46;
    const plotW = chartW - padL - padR;
    const plotH = chartH - padT - padB;
    const barGap = 14;
    const barW = Math.max(24, Math.floor((plotW - barGap * (statusData.length - 1)) / statusData.length));

    const chartBarsSvg = statusData.map((d, i) => {
      const x = padL + i * (barW + barGap);
      const h = Math.round((d.count / maxCount) * plotH);
      const y = padT + plotH - h;
      const shortLbl = d.label.length > 10 ? d.label.slice(0, 9) + '…' : d.label;
      return `
        <g>
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(4, h)}" rx="6" fill="${d.color}" opacity="0.9"></rect>
          <text x="${x + barW / 2}" y="${Math.max(14, y - 6)}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${d.count}</text>
          <text x="${x + barW / 2}" y="${chartH - 18}" text-anchor="middle" font-size="10.5" fill="#475569">${shortLbl}</text>
        </g>`;
    }).join('');

    const revMax = Math.max(1, totalRev, paidRev, totalExpense);
    const revBars = [
      { label: 'Total Revenue', val: totalRev, color: '#0D7A3E' },
      { label: 'Paid Revenue', val: paidRev, color: '#10B981' },
      { label: 'Total Expense', val: totalExpense, color: '#EF4444' },
      { label: 'Net Balance', val: Math.max(0, totalRev - totalExpense), color: '#FF6B00' }
    ];

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 class="fw-bold mb-0"><i class="bi bi-speedometer2 text-success me-2"></i>Digital Admin Dashboard</h4>
          <small class="text-muted">${escapeHtml((app.data.siteSettings && (app.data.siteSettings.name || app.data.siteSettings.siteName)) || 'NAWADIR BD')} লাইভ স্টোর ও অর্ডার সামারি</small>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn nw-btn-orange btn-sm" onclick="adminPanel.editingProductId=null; adminPanel.productVariantsDraft=[]; adminPanel.render('add-product')"><i class="bi bi-plus-circle me-1"></i>Add Product</button>
          <button class="btn nw-btn-green btn-sm" onclick="adminPanel.render('add-order')"><i class="bi bi-bag-plus me-1"></i>Add Order</button>
          <button class="btn btn-outline-danger btn-sm" onclick="adminPanel.render('expenses')"><i class="bi bi-wallet2 me-1"></i>Expenses</button>
          <button class="btn btn-outline-dark btn-sm" onclick="adminPanel.render('reports')"><i class="bi bi-printer me-1"></i>Reports</button>
        </div>
      </div>



      <div class="row g-3 mb-3">
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi">
            <small class="text-white-50">Total Revenue</small>
            <div class="fs-4 fw-bold text-warning" data-count="${totalRev}" data-prefix="৳">৳0</div>
            <small class="text-info">Paid: ৳${paidRev.toLocaleString()}</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#1E293B,#0D7A3E);">
            <small class="text-white-50">Total Orders</small>
            <div class="fs-4 fw-bold" data-count="${orders.length}">0</div>
            <small class="text-warning">Pending: ${pendingOrd}</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#064E3B,#10B981);">
            <small class="text-white-50">Products</small>
            <div class="fs-4 fw-bold" data-count="${products.length}">0</div>
            <small class="text-white-50">Low Stock: ${lowStock.length}</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#334155,#0F172A);">
            <small class="text-white-50">Customers &amp; Leads</small>
            <div class="fs-4 fw-bold" data-count="${customers.length}">0</div>
            <small class="text-warning">Incomplete: ${incomplete.length} | Custom: ${customOrders.length}</small>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#0284C7,#0369A1); cursor:pointer;" onclick="adminPanel.filters.orders.pill='Pending Process'; adminPanel.render('orders')">
            <small class="text-white-50">Pending Process</small>
            <div class="fs-4 fw-bold" data-count="${pendingProcess}">0</div>
            <small class="text-white-50">Processing &amp; Confirmed</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#BE185D,#9D174D); cursor:pointer;" onclick="adminPanel.filters.orders.pill='Returned'; adminPanel.render('orders')">
            <small class="text-white-50">Returns Products</small>
            <div class="fs-4 fw-bold" data-count="${returnedOrd}">0</div>
            <small class="text-white-50">Returned Orders</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#DC2626,#991B1B); cursor:pointer;" onclick="adminPanel.render('expenses')">
            <small class="text-white-50">Total Expense</small>
            <div class="fs-4 fw-bold" data-count="${totalExpense}" data-prefix="৳">৳0</div>
            <small class="text-white-50">${expenses.length} entries (Click to manage)</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-admin-kpi" style="background:linear-gradient(135deg,#4F46E5,#3730A3); cursor:pointer;" onclick="adminPanel.render('customers')">
            <small class="text-white-50">Total User</small>
            <div class="fs-4 fw-bold" data-count="${totalUsers}">0</div>
            <small class="text-white-50">Cust: ${customers.length} | Team: ${admins.length + workers.length}</small>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-lg-7">
          <div class="border rounded-4 p-3 h-100 bg-light">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0"><i class="bi bi-bag-check text-success me-1"></i>Recent Orders</h6>
              <button class="btn btn-link btn-sm p-0 text-success" onclick="adminPanel.setFilterPill('orders','all','orders')">View All →</button>
            </div>
            <div class="table-responsive">
              <table class="table table-sm table-hover small mb-0 bg-white rounded-3 overflow-hidden">
                <thead class="table-light"><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Pay</th><th>Status</th></tr></thead>
                <tbody>
                  ${orders.slice(0, 6).map((o) => `
                    <tr>
                      <td class="fw-bold text-nowrap">${escapeHtml(o.id)}${this.copyBtn(o.id, 'Order ID')}</td>
                      <td>${escapeHtml(o.customerName)}<br/><small class="text-muted text-nowrap">${escapeHtml(o.phone)}${this.copyBtn(o.phone, 'Phone')}</small></td>
                      <td class="fw-bold text-success">৳${Number(o.total || 0).toLocaleString()}</td>
                      <td><span class="badge ${String(o.paymentStatus).toLowerCase() === 'paid' ? 'bg-success' : 'bg-danger'}">${escapeHtml(o.paymentStatus || 'Unpaid')}</span></td>
                      <td><span class="badge bg-dark">${escapeHtml(o.status)}</span></td>
                    </tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">No orders yet</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="border rounded-4 p-3 h-100 bg-light">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0"><i class="bi bi-exclamation-triangle text-danger me-1"></i>Low Stock &amp; Alerts</h6>
              <button class="btn btn-link btn-sm p-0 text-success" onclick="adminPanel.render('products')">Manage →</button>
            </div>
            <div class="d-grid gap-2">
              ${lowStock.slice(0, 5).map((p) => `
                <div class="d-flex justify-content-between align-items-center bg-white p-2 rounded-3 border small">
                  <span class="fw-semibold text-truncate" style="max-width:190px;">${escapeHtml(p.name)}</span>
                  <span class="badge bg-danger">Stock: ${p.stock}</span>
                </div>`).join('') || '<div class="text-muted small py-3 text-center">All products have healthy stock!</div>'}
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Graph Chart Section -->
      <div class="row g-3">
        <div class="col-lg-8">
          <div class="nw-dash-chart-card h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0"><i class="bi bi-bar-chart-fill text-success me-2"></i>Orders Status Overview Graph</h6>
              <span class="badge bg-light text-dark border">Total: ${orders.length} Orders</span>
            </div>
            <svg viewBox="0 0 ${chartW} ${chartH}" class="nw-dash-chart-svg" role="img" aria-label="Orders Status Graph">
              <line x1="${padL}" y1="${padT + plotH}" x2="${chartW - padR}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1.5" />
              <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1.5" />
              ${chartBarsSvg}
            </svg>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="nw-dash-chart-card h-100 d-flex flex-column justify-content-between">
            <h6 class="fw-bold mb-3"><i class="bi bi-pie-chart-fill text-warning me-2"></i>Revenue vs Expense Chart</h6>
            <div class="d-grid gap-3 my-auto">
              ${revBars.map((rb) => {
                const pct = Math.min(100, Math.round((rb.val / revMax) * 100));
                return `
                  <div>
                    <div class="d-flex justify-content-between small fw-semibold mb-1">
                      <span>${rb.label}</span>
                      <span>৳${rb.val.toLocaleString()}</span>
                    </div>
                    <div class="progress" style="height:10px;border-radius:99px;background:#f1f5f9;">
                      <div class="progress-bar" style="width:${pct}%;background:${rb.color};border-radius:99px;"></div>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
  },

  // ==================== 2. PRODUCTS LIST (WITH CLICK-TO-EXPAND VARIANTS) ====================
  toggleExpandProduct(id) {
    this.expandedProducts[id] = !this.expandedProducts[id];
    this.render('products');
  },

  async toggleProductActive(id, active) {
    const res = await api.put('admin/products', { id, active });
    if (res && res.ok) {
      await app.refreshBootstrap();
      this.render('products');
      showToast('Product status updated!');
    }
  },

  tabProducts() {
    const all = app.data.products || [];
    const f = this.filters.products;
    const pills = [
      { id: 'all', label: 'All', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((p) => p.active !== false).length },
      { id: 'inactive', label: 'Inactive', count: all.filter((p) => p.active === false).length },
      { id: 'variant', label: 'Variant', count: all.filter((p) => p.type === 'variant' || (p.variants && p.variants.length)).length },
      { id: 'single', label: 'Single', count: all.filter((p) => p.type === 'single').length },
      { id: 'digital', label: 'Digital', count: all.filter((p) => p.type === 'digital').length },
      { id: 'low', label: 'Low Stock', count: all.filter((p) => p.type !== 'digital' && Number(p.stock || 0) <= 5).length }
    ];

    let list = [...all];
    if (f.pill === 'active') list = list.filter((p) => p.active !== false);
    else if (f.pill === 'inactive') list = list.filter((p) => p.active === false);
    else if (f.pill === 'variant') list = list.filter((p) => p.type === 'variant' || (p.variants && p.variants.length));
    else if (f.pill === 'single') list = list.filter((p) => p.type === 'single');
    else if (f.pill === 'digital') list = list.filter((p) => p.type === 'digital');
    else if (f.pill === 'low') list = list.filter((p) => p.type !== 'digital' && Number(p.stock || 0) <= 5);

    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter((p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    }

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-box-seam text-success me-2"></i>Products List (${list.length})</h5>
        <div class="d-flex gap-2">
          <input class="form-control form-control-sm" style="width:220px;" placeholder="Search Name, SKU, Brand..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('products', this.value, 'products')" />
          <button class="btn nw-btn-orange btn-sm" onclick="adminPanel.editingProductId=null; adminPanel.productVariantsDraft=[]; adminPanel.render('add-product')">+ Add Product</button>
        </div>
      </div>

      ${this.renderFilterPills('products', pills, 'products')}

      <div class="table-responsive">
        <table class="table table-hover align-middle small">
          <thead class="table-light">
            <tr>
              <th>Product</th>
              <th>SKU &amp; Brand</th>
              <th>Category Tree</th>
              <th>Type</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((p) => {
              const hasVars = Array.isArray(p.variants) && p.variants.length > 0;
              const isOpen = !!this.expandedProducts[p.id];
              const minVarPrice = hasVars ? Math.min(...p.variants.map((v) => Number(v.price || p.price))) : p.price;
              const maxVarPrice = hasVars ? Math.max(...p.variants.map((v) => Number(v.price || p.price))) : p.price;
              const totalVarStock = hasVars ? p.variants.reduce((s, v) => s + Number(v.stock || 0), 0) : p.stock;

              return `
                <tr class="${hasVars ? 'cursor-pointer' : ''}" style="${hasVars ? 'cursor:pointer;' : ''}" onclick="${hasVars ? `adminPanel.toggleExpandProduct('${p.id}')` : ''}">
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <img src="${p.image}" style="width:42px;height:42px;object-fit:contain;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;" />
                      <div>
                        <div class="fw-bold">${escapeHtml(p.name)}</div>
                        ${hasVars ? `<span class="badge bg-info-subtle text-dark border"><i class="bi bi-chevron-${isOpen ? 'up' : 'down'} me-1"></i>${p.variants.length} Variants (Click to ${isOpen ? 'Hide' : 'View'})</span>` : ''}
                      </div>
                    </div>
                  </td>
                  <td><code>${escapeHtml(p.sku)}</code><br/><small class="text-muted">${escapeHtml(p.brand || '')}</small></td>
                  <td>
                    <span class="fw-semibold">${escapeHtml(p.category || '')}</span>
                    ${p.subCategory ? `<br/><small class="text-muted">↳ ${escapeHtml(p.subCategory)}${p.childCategory ? ' → ' + escapeHtml(p.childCategory) : ''}</small>` : ''}
                  </td>
                  <td><span class="badge ${p.type === 'digital' ? 'bg-primary' : p.type === 'variant' ? 'bg-info text-dark' : 'bg-secondary'}">${escapeHtml(p.type || 'single')}</span></td>
                  <td class="fw-bold text-success">
                    ${hasVars && minVarPrice !== maxVarPrice ? `৳${minVarPrice.toLocaleString()} - ৳${maxVarPrice.toLocaleString()}` : `৳${Number(p.price).toLocaleString()}`}
                  </td>
                  <td><span class="badge ${totalVarStock > 5 || p.type === 'digital' ? 'bg-success-subtle text-success' : 'bg-danger'}">${p.type === 'digital' ? 'Digital' : totalVarStock}</span></td>
                  <td onclick="event.stopPropagation()">
                    <div class="form-check form-switch mb-0">
                      <input class="form-check-input" type="checkbox" ${p.active !== false ? 'checked' : ''} onchange="adminPanel.toggleProductActive('${p.id}', this.checked)" />
                    </div>
                  </td>
                  <td class="text-end" onclick="event.stopPropagation()">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="adminPanel.editProduct('${p.id}')"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteProduct('${p.id}')"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>
                ${hasVars && isOpen ? `
                  <tr class="nw-variant-drawer">
                    <td colspan="8" class="p-3">
                      <div class="small fw-bold text-success mb-2"><i class="bi bi-diagram-2 me-1"></i>Variants under "${escapeHtml(p.name)}":</div>
                      <div class="row g-2">
                        ${p.variants.map((v) => `
                          <div class="col-6 col-md-4 col-lg-3">
                            <div class="bg-white border rounded-3 p-2 small d-flex justify-content-between align-items-center">
                              <div><strong>${escapeHtml(v.label)}</strong><div class="text-muted">Stock: ${Number(v.stock || 0)}</div></div>
                              <span class="fw-bold text-success">৳${Number(v.price || 0).toLocaleString()}</span>
                            </div>
                          </div>`).join('')}
                      </div>
                    </td>
                  </tr>` : ''}`;
            }).join('') || '<tr><td colspan="8" class="text-center text-muted py-4">No products found.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  // ==================== 3 & 4. ADD / EDIT PRODUCT (SINGLE, VARIANT, DIGITAL) ====================
  editProduct(id) {
    const p = (app.data.products || []).find((x) => x.id === id);
    if (!p) return;
    this.editingProductId = id;
    this.productVariantsDraft = Array.isArray(p.variants) ? p.variants.map((v) => ({ ...v })) : [];
    this.render('add-product');
  },

  async deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    const res = await api.del(`admin/products?id=${encodeURIComponent(id)}`, { id });
    if (res && res.ok) {
      await app.refreshBootstrap();
      this.render('products');
      showToast('Product deleted!');
    }
  },

  addVariantDraftRow(label = '', price = '', stock = '') {
    this.productVariantsDraft.push({ label, price: Number(price || 0), stock: Number(stock || 10) });
    this.renderVariantDraftRows();
  },

  removeVariantDraftRow(idx) {
    this.productVariantsDraft.splice(idx, 1);
    this.renderVariantDraftRows();
  },

  updateVariantDraftField(idx, field, value) {
    if (!this.productVariantsDraft[idx]) return;
    this.productVariantsDraft[idx][field] = field === 'label' ? value : Number(value || 0);
  },

  renderVariantDraftRows() {
    const box = document.getElementById('ap-variant-rows');
    if (!box) return;
    box.innerHTML = this.productVariantsDraft.map((v, idx) => `
      <div class="row g-2 align-items-center mb-2">
        <div class="col-5"><input class="form-control form-control-sm" placeholder="Variant (e.g. Red / 128GB)" value="${escapeHtml(v.label)}" oninput="adminPanel.updateVariantDraftField(${idx}, 'label', this.value)" /></div>
        <div class="col-3"><input type="number" class="form-control form-control-sm" placeholder="Price ৳" value="${v.price}" oninput="adminPanel.updateVariantDraftField(${idx}, 'price', this.value)" /></div>
        <div class="col-3"><input type="number" class="form-control form-control-sm" placeholder="Stock" value="${v.stock ?? 10}" oninput="adminPanel.updateVariantDraftField(${idx}, 'stock', this.value)" /></div>
        <div class="col-1 text-end"><button type="button" class="btn btn-sm btn-outline-danger" onclick="adminPanel.removeVariantDraftRow(${idx})"><i class="bi bi-x"></i></button></div>
      </div>`).join('') || '<div class="small text-muted">No variants added yet. Click chips above or "+ Add Variant Row".</div>';
  },

  onAddProductTypeChange(typeVal) {
    const varSec = document.getElementById('ap-variant-section');
    const digSec = document.getElementById('ap-digital-section');
    if (varSec) varSec.style.display = typeVal === 'variant' ? 'block' : 'none';
    if (digSec) digSec.style.display = typeVal === 'digital' ? 'block' : 'none';
  },

  onCategorySelectChange(catName) {
    const cat = (app.data.categories || []).find((c) => c.name === catName);
    const subSel = document.getElementById('ap-subcat');
    const childSel = document.getElementById('ap-childcat');
    if (!subSel || !childSel) return;
    const subs = (cat && Array.isArray(cat.subCategories)) ? cat.subCategories : [];
    subSel.innerHTML = `<option value="">-- Sub Category --</option>` + subs.map((s) => {
      const sName = typeof s === 'string' ? s : s.name;
      return `<option value="${escapeHtml(sName)}">${escapeHtml(sName)}</option>`;
    }).join('');
    childSel.innerHTML = `<option value="">-- Child Category --</option>`;
  },

  onSubCategorySelectChange(subName) {
    const catName = document.getElementById('ap-cat')?.value || '';
    const cat = (app.data.categories || []).find((c) => c.name === catName);
    const childSel = document.getElementById('ap-childcat');
    if (!childSel || !cat || !Array.isArray(cat.subCategories)) return;
    const sub = cat.subCategories.find((s) => (typeof s === 'string' ? s : s.name) === subName);
    const children = (sub && typeof sub === 'object' && Array.isArray(sub.children)) ? sub.children : [];
    childSel.innerHTML = `<option value="">-- Child Category --</option>` + children.map((ch) => {
      const cName = typeof ch === 'string' ? ch : ch.name;
      return `<option value="${escapeHtml(cName)}">${escapeHtml(cName)}</option>`;
    }).join('');
  },

  tabAddProduct() {
    const p = this.editingProductId ? (app.data.products || []).find((x) => x.id === this.editingProductId) : null;
    if (p && !this.productVariantsDraft.length && Array.isArray(p.variants)) {
      this.productVariantsDraft = p.variants.map((v) => ({ ...v }));
    }
    const cats = app.data.categories || [];
    const brands = app.data.brands || [];
    const savedVariants = app.data.variants || [];
    const curCat = cats.find((c) => c.name === (p?.category || ''));
    const curSubs = (curCat && Array.isArray(curCat.subCategories)) ? curCat.subCategories : [];
    const curSubObj = curSubs.find((s) => (typeof s === 'string' ? s : s.name) === (p?.subCategory || ''));
    const curChildren = (curSubObj && typeof curSubObj === 'object' && Array.isArray(curSubObj.children)) ? curSubObj.children : [];

    setTimeout(() => this.renderVariantDraftRows(), 30);

    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-plus-circle text-success me-2"></i>${p ? 'Edit Product' : 'Add New Product'}</h5>
        <button class="btn btn-sm btn-outline-secondary" onclick="adminPanel.editingProductId=null; adminPanel.render('products')">← Back to List</button>
      </div>

      <form onsubmit="adminPanel.saveProduct(event)">
        <div class="row g-3">
          <div class="col-md-6"><label class="form-label small fw-bold">Product Name * (Unique)</label><input required name="name" class="form-control" value="${escapeHtml(p?.name || '')}" /></div>
          <div class="col-md-3"><label class="form-label small fw-bold">SKU * (Unique)</label><input required name="sku" class="form-control" value="${escapeHtml(p?.sku || '')}" /></div>
          <div class="col-md-3">
            <label class="form-label small fw-bold">Product Type</label>
            <select name="type" class="form-select" onchange="adminPanel.onAddProductTypeChange(this.value)">
              <option value="single" ${(!p || p.type === 'single') ? 'selected' : ''}>Single Product</option>
              <option value="variant" ${p?.type === 'variant' ? 'selected' : ''}>Variant Product</option>
              <option value="digital" ${p?.type === 'digital' ? 'selected' : ''}>Digital Product</option>
            </select>
          </div>

          <div class="col-md-3">
            <label class="form-label small fw-bold">Category</label>
            <select id="ap-cat" name="category" class="form-select" onchange="adminPanel.onCategorySelectChange(this.value)">
              <option value="">-- Category --</option>
              ${cats.map((c) => `<option value="${escapeHtml(c.name)}" ${p?.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small fw-bold">Sub Category</label>
            <select id="ap-subcat" name="subCategory" class="form-select" onchange="adminPanel.onSubCategorySelectChange(this.value)">
              <option value="">-- Sub Category --</option>
              ${curSubs.map((s) => { const n = typeof s === 'string' ? s : s.name; return `<option value="${escapeHtml(n)}" ${p?.subCategory === n ? 'selected' : ''}>${escapeHtml(n)}</option>`; }).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small fw-bold">Child Category</label>
            <select id="ap-childcat" name="childCategory" class="form-select">
              <option value="">-- Child Category --</option>
              ${curChildren.map((ch) => { const n = typeof ch === 'string' ? ch : ch.name; return `<option value="${escapeHtml(n)}" ${p?.childCategory === n ? 'selected' : ''}>${escapeHtml(n)}</option>`; }).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small fw-bold">Brand</label>
            <select name="brand" class="form-select">
              ${brands.map((b) => `<option value="${escapeHtml(b.name)}" ${p?.brand === b.name ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')}
            </select>
          </div>

          <div class="col-md-4"><label class="form-label small fw-bold">Regular / Old Price (৳)</label><input type="number" name="oldPrice" class="form-control" value="${p?.oldPrice || ''}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Sale Price (৳) *</label><input required type="number" name="price" class="form-control" value="${p?.price || ''}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Stock Quantity *</label><input required type="number" name="stock" class="form-control" value="${p?.stock ?? 25}" /></div>

          <div class="col-md-6">
            <label class="form-label small fw-bold">Primary Image URL</label>
            <input name="image" class="form-control" value="${escapeHtml(p?.image || '')}" oninput="const pr=document.getElementById('ap-img-prev'); if(pr) pr.src=this.value||'/assets/img/logo.jpg';" />
          </div>
          <div class="col-md-6 d-flex align-items-center gap-3">
            <img id="ap-img-prev" src="${p?.image || '/assets/img/logo.jpg'}" style="width:54px;height:54px;object-fit:contain;border-radius:10px;border:1px solid #e2e8f0;" />
            <div class="flex-grow-1">
              <label class="form-label small fw-bold">Extra Gallery Images (Comma separated URLs)</label>
              <input name="extraImages" class="form-control form-control-sm" value="${escapeHtml((p?.images || []).join(', '))}" placeholder="https://..., https://..." />
            </div>
          </div>

          <!-- Digital Product Section -->
          <div id="ap-digital-section" class="col-12" style="display:${p?.type === 'digital' ? 'block' : 'none'};">
            <div class="p-3 rounded-4 bg-primary-subtle border border-primary-subtle">
              <label class="form-label small fw-bold text-primary"><i class="bi bi-cloud-arrow-down-fill me-1"></i>Digital Product Download Link *</label>
              <input name="digitalUrl" class="form-control" value="${escapeHtml(p?.digitalUrl || '')}" placeholder="https://drive.google.com/... or direct file URL" />
              <small class="text-muted">নোট: ডিজিটাল পণ্যে Cash On Delivery বন্ধ থাকবে। অনলাইন পেমেন্টের পর অ্যাডমিন অর্ডার অনুমোদন করলেই কাস্টমার Track Page-এ ডাউনলোড বাটন পাবেন।</small>
            </div>
          </div>

          <!-- Variant Product Section -->
          <div id="ap-variant-section" class="col-12" style="display:${p?.type === 'variant' ? 'block' : 'none'};">
            <div class="p-3 rounded-4 bg-light border">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <span class="small fw-bold text-success"><i class="bi bi-sliders me-1"></i>Variant Pricing &amp; Stock Builder</span>
                <button type="button" class="btn btn-sm nw-btn-green" onclick="adminPanel.addVariantDraftRow('', document.querySelector('[name=price]').value, 10)">+ Add Variant Row</button>
              </div>
              <div class="mb-3">
                <small class="text-muted d-block mb-1">সংরক্ষিত ভেরিয়েন্ট থেকে এক ক্লিকে যোগ করুন:</small>
                <div class="d-flex flex-wrap gap-1">
                  ${savedVariants.map((sv) => {
                    const vals = String(sv.values || '').split(',').map((x) => x.trim()).filter(Boolean);
                    return vals.map((v) => `<button type="button" class="btn btn-xs btn-outline-success py-0 px-2 rounded-pill" onclick="adminPanel.addVariantDraftRow('${escapeHtml(sv.name + ': ' + v)}', document.querySelector('[name=price]').value, 10)">+ ${escapeHtml(sv.name)}: ${escapeHtml(v)}</button>`).join('');
                  }).join('') || '<small class="text-muted">Variant Management থেকে Attribute যোগ করুন।</small>'}
                </div>
              </div>
              <div id="ap-variant-rows"></div>
            </div>
          </div>

          <div class="col-md-6"><label class="form-label small fw-bold">Description</label><textarea name="description" rows="2" class="form-control">${escapeHtml(p?.description || '')}</textarea></div>
          <div class="col-md-6"><label class="form-label small fw-bold">Specifications</label><textarea name="specs" rows="2" class="form-control">${escapeHtml(p?.specs || '')}</textarea></div>

          <div class="col-12 d-flex flex-wrap gap-4">
            <div class="form-check form-switch"><input class="form-check-input" type="checkbox" name="active" ${(!p || p.active !== false) ? 'checked' : ''} /><label class="form-check-label small fw-bold">Active (Visible in Store)</label></div>
            <div class="form-check form-switch"><input class="form-check-input" type="checkbox" name="isDeal" ${p?.isDeal ? 'checked' : ''} /><label class="form-check-label small fw-bold">Deal Of The Day</label></div>
          </div>

          <div class="col-12"><button class="btn nw-btn-orange px-4 fw-bold">${p ? 'Update Product' : 'Save Product'}</button></div>
        </div>
      </form>`;
  },

  async saveProduct(e) {
    e.preventDefault();
    const f = e.target;
    const extraImgs = (f.extraImages.value || '').split(',').map((s) => s.trim()).filter(Boolean);
    const mainImg = f.image.value.trim();
    const images = mainImg ? [mainImg, ...extraImgs.filter((x) => x !== mainImg)] : extraImgs;

    const payload = {
      id: this.editingProductId || undefined,
      name: f.name.value.trim(),
      sku: f.sku.value.trim(),
      type: f.type.value,
      category: f.category.value,
      subCategory: f.subCategory.value,
      childCategory: f.childCategory.value,
      brand: f.brand.value,
      oldPrice: Number(f.oldPrice.value || 0),
      price: Number(f.price.value || 0),
      stock: Number(f.stock.value || 0),
      image: mainImg,
      images,
      digitalUrl: f.digitalUrl ? f.digitalUrl.value.trim() : '',
      description: f.description.value.trim(),
      specs: f.specs.value.trim(),
      active: f.active.checked,
      isDeal: f.isDeal.checked,
      variants: f.type.value === 'variant' ? this.productVariantsDraft.filter((v) => v.label && v.label.trim()) : []
    };

    const res = this.editingProductId
      ? await api.put('admin/products', payload)
      : await api.post('admin/products', payload);

    if (res && res.ok) {
      showToast(this.editingProductId ? 'Product updated!' : 'Product added!');
      this.editingProductId = null;
      this.productVariantsDraft = [];
      await app.refreshBootstrap();
      this.render('products');
    } else {
      showToast((res && res.error) || 'Failed to save product', 'danger');
    }
  },

  tabBrands() {
    const all = app.data.brands || [];
    const f = this.filters.brands;
    const editItem = this.editingIds.brands ? all.find((x) => x.id === this.editingIds.brands) : null;
    const pills = [
      { id: 'all', label: 'All Brands', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length },
      { id: 'inactive', label: 'Inactive', count: all.filter((x) => x.active === false).length }
    ];
    let list = all.filter((x) => f.pill === 'all' ? true : f.pill === 'active' ? x.active !== false : x.active === false);
    if (f.search) list = list.filter((x) => (x.name || '').toLowerCase().includes(f.search.toLowerCase()));

    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-award text-success me-2"></i>Brand Management</h5>
        <input class="form-control form-control-sm" style="width:200px;" placeholder="Search brands..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('brands', this.value, 'brands')" />
      </div>
      ${this.renderFilterPills('brands', pills, 'brands')}

      <form class="p-3 bg-light rounded-4 border mb-4" onsubmit="adminPanel.saveBrand(event)">
        <div class="row g-2 align-items-end">
          <div class="col-md-3"><label class="form-label small fw-bold">Brand Name *</label><input required name="name" class="form-control form-control-sm" value="${escapeHtml(editItem?.name || '')}" oninput="const s=this.form.slug; if(s) s.value=adminPanel.slugify(this.value);" /></div>
          <div class="col-md-3"><label class="form-label small fw-bold">Slug (Auto)</label><input name="slug" class="form-control form-control-sm" value="${escapeHtml(editItem?.slug || '')}" /></div>
          <div class="col-md-3"><label class="form-label small fw-bold">Image URL</label><input name="image" class="form-control form-control-sm" value="${escapeHtml(editItem?.image || '')}" oninput="const p=document.getElementById('br-prev'); if(p) p.src=this.value||'/assets/img/logo.jpg';" /></div>
          <div class="col-md-1 text-center"><img id="br-prev" src="${editItem?.image || '/assets/img/logo.jpg'}" style="width:36px;height:36px;object-fit:contain;border-radius:8px;border:1px solid #cbd5e1;" /></div>
          <div class="col-md-2">
            <select name="active" class="form-select form-select-sm mb-1"><option value="true" ${(!editItem || editItem.active !== false) ? 'selected' : ''}>Active</option><option value="false" ${editItem?.active === false ? 'selected' : ''}>Inactive</option></select>
            <button class="btn nw-btn-green btn-sm w-100">${editItem ? 'Update' : 'Add Brand'}</button>
          </div>
        </div>
      </form>

      <div class="row g-2">
        ${list.map((b) => `
          <div class="col-md-4">
            <div class="p-3 border rounded-4 d-flex align-items-center justify-content-between bg-white">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <img src="${b.image || '/assets/img/logo.jpg'}" style="width:38px;height:38px;object-fit:contain;border-radius:8px;" />
                <div class="min-w-0">
                  <div class="fw-bold small text-truncate">${escapeHtml(b.name)}</div>
                  <small class="text-muted">${escapeHtml(b.slug || '')} • <span class="${b.active !== false ? 'text-success' : 'text-danger'}">${b.active !== false ? 'Active' : 'Inactive'}</span></small>
                </div>
              </div>
              <div class="d-flex gap-1">
                <button class="btn btn-xs btn-outline-primary" onclick="adminPanel.editingIds.brands='${b.id}'; adminPanel.render('brands')"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('brands', '${b.id}', 'brands')"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>`).join('')}
      </div>`;
  },

  async saveBrand(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.brands || undefined, name: f.name.value.trim(), slug: f.slug.value.trim() || this.slugify(f.name.value), image: f.image.value.trim(), active: f.active.value === 'true' };
    const res = this.editingIds.brands ? await api.put('admin/brands', payload) : await api.post('admin/brands', payload);
    if (res && res.ok) { this.editingIds.brands = null; await app.refreshBootstrap(); this.render('brands'); showToast('Brand saved!'); }
  },

  // ==================== 7. CATEGORY MANAGEMENT (CLICK-TO-EXPAND MAIN -> SUB -> CHILD) ====================
  toggleCategoryNode(catId) {
    this.expandedCatId = this.expandedCatId === catId ? null : catId;
    this.expandedSubKey = null;
    this.render('categories');
  },

  toggleSubCategoryNode(catId, sIdx) {
    const key = `${catId}::${sIdx}`;
    this.expandedSubKey = this.expandedSubKey === key ? null : key;
    this.render('categories');
  },

  tabCategories() {
    const all = app.data.categories || [];
    const f = this.filters.categories;
    const editItem = this.editingIds.categories ? all.find((x) => x.id === this.editingIds.categories) : null;
    const pills = [
      { id: 'all', label: 'All Main Categories', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length },
      { id: 'inactive', label: 'Inactive', count: all.filter((x) => x.active === false).length }
    ];
    let list = all.filter((x) => f.pill === 'all' ? true : f.pill === 'active' ? x.active !== false : x.active === false);
    if (f.search) list = list.filter((x) => (x.name || '').toLowerCase().includes(f.search.toLowerCase()));

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0"><i class="bi bi-diagram-3 text-success me-2"></i>Category Management</h5>
          <small class="text-muted">Click a Main Category to view Sub-Categories, then click a Sub-Category to view Child Categories.</small>
        </div>
        <input class="form-control form-control-sm" style="width:220px;" placeholder="Search main categories..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('categories', this.value, 'categories')" />
      </div>
      ${this.renderFilterPills('categories', pills, 'categories')}

      <form class="p-3 bg-light rounded-4 border mb-4" onsubmit="adminPanel.saveCategory(event)">
        <div class="row g-2 align-items-end">
          <div class="col-md-3"><label class="form-label small fw-bold">Main Category Name *</label><input required name="name" class="form-control form-control-sm" value="${escapeHtml(editItem?.name || '')}" oninput="const s=this.form.slug; if(s) s.value=adminPanel.slugify(this.value);" /></div>
          <div class="col-md-2"><label class="form-label small fw-bold">Slug (Auto)</label><input name="slug" class="form-control form-control-sm" value="${escapeHtml(editItem?.slug || '')}" /></div>
          <div class="col-md-3"><label class="form-label small fw-bold">Image URL</label><input name="image" class="form-control form-control-sm" value="${escapeHtml(editItem?.image || '')}" oninput="const p=document.getElementById('cat-prev'); if(p) p.src=this.value||'/assets/img/logo.jpg';" /></div>
          <div class="col-md-1 text-center"><img id="cat-prev" src="${editItem?.image || '/assets/img/logo.jpg'}" style="width:36px;height:36px;object-fit:contain;border-radius:8px;border:1px solid #cbd5e1;" /></div>
          <div class="col-md-3 d-flex gap-1">
            <select name="active" class="form-select form-select-sm"><option value="true" ${(!editItem || editItem.active !== false) ? 'selected' : ''}>Active</option><option value="false" ${editItem?.active === false ? 'selected' : ''}>Inactive</option></select>
            <button class="btn nw-btn-green btn-sm text-nowrap">${editItem ? 'Update' : 'Add Cat'}</button>
            ${editItem ? `<button type="button" class="btn btn-outline-secondary btn-sm" onclick="adminPanel.editingIds.categories=null; adminPanel.render('categories')">Cancel</button>` : ''}
          </div>
        </div>
      </form>

      <div class="d-grid gap-2">
        ${list.map((c) => {
          const subs = Array.isArray(c.subCategories) ? c.subCategories : [];
          const isOpen = this.expandedCatId === c.id;
          return `
            <div class="nw-cat-node ${isOpen ? 'is-open' : ''}">
              <div class="nw-cat-header d-flex flex-wrap justify-content-between align-items-center gap-2" onclick="adminPanel.toggleCategoryNode('${c.id}')">
                <div class="d-flex align-items-center gap-3">
                  <i class="bi bi-chevron-right nw-cat-chevron fs-5"></i>
                  <img src="${c.image || '/assets/img/logo.jpg'}" style="width:42px;height:42px;object-fit:contain;border-radius:10px;border:1px solid #e2e8f0;background:#fff;padding:2px;" />
                  <div>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                      <span class="fw-bold text-dark">${escapeHtml(c.name)}</span>
                      <span class="badge ${c.active !== false ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}">${c.active !== false ? 'Active' : 'Inactive'}</span>
                      <span class="badge bg-primary-subtle text-primary rounded-pill">${subs.length} Sub</span>
                    </div>
                    <div class="small text-muted">Slug: <code>${escapeHtml(c.slug || '')}</code></div>
                  </div>
                </div>
                <div class="d-flex gap-1" onclick="event.stopPropagation()">
                  <button class="btn btn-sm btn-outline-success" onclick="adminPanel.addSubCatPrompt('${c.id}')"><i class="bi bi-plus-lg me-1"></i>Sub Category</button>
                  <button class="btn btn-sm btn-outline-primary" title="Edit Category" onclick="adminPanel.editingIds.categories='${c.id}'; adminPanel.render('categories')"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-sm btn-outline-danger" title="Delete Category" onclick="adminPanel.deleteCol('categories', '${c.id}', 'categories')"><i class="bi bi-trash"></i></button>
                </div>
              </div>

              ${isOpen ? `
                <div class="px-3 pb-3 pt-2 border-top bg-light nw-admin-reveal">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <small class="fw-bold text-success text-uppercase" style="letter-spacing:0.4px;"><i class="bi bi-diagram-2 me-1"></i>Sub-Categories of ${escapeHtml(c.name)}</small>
                    <small class="text-muted">Click any sub-category to view child categories</small>
                  </div>
                  ${subs.length ? `<div class="d-grid gap-2">${subs.map((s, sIdx) => {
                    const sName = typeof s === 'string' ? s : s.name;
                    const children = (typeof s === 'object' && Array.isArray(s.children)) ? s.children : [];
                    const isSubOpen = this.expandedSubKey === `${c.id}::${sIdx}`;
                    return `
                      <div class="nw-sub-node ${isSubOpen ? 'is-open' : ''}">
                        <div class="nw-sub-header d-flex justify-content-between align-items-center gap-2" onclick="adminPanel.toggleSubCategoryNode('${c.id}', ${sIdx})">
                          <div class="d-flex align-items-center gap-2 small">
                            <i class="bi ${isSubOpen ? 'bi-chevron-down text-info' : 'bi-chevron-right text-muted'}"></i>
                            <span class="fw-bold text-dark">${escapeHtml(sName)}</span>
                            <span class="badge bg-info-subtle text-info rounded-pill">${children.length} Child</span>
                          </div>
                          <div class="d-flex gap-1" onclick="event.stopPropagation()">
                            <button class="btn btn-xs btn-outline-success py-0 px-2" onclick="adminPanel.addChildCatPrompt('${c.id}', ${sIdx})">+ Child</button>
                            <button class="btn btn-xs btn-outline-primary py-0 px-2" onclick="adminPanel.editSubCatPrompt('${c.id}', ${sIdx})"><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-xs btn-outline-danger py-0 px-2" onclick="adminPanel.deleteSubCat('${c.id}', ${sIdx})"><i class="bi bi-trash"></i></button>
                          </div>
                        </div>
                        ${isSubOpen ? `
                          <div class="px-3 pb-3 pt-2 border-top bg-light nw-admin-reveal">
                            <small class="d-block fw-bold text-info mb-2"><i class="bi bi-tags me-1"></i>Child Categories under ${escapeHtml(sName)}</small>
                            ${children.length ? `
                              <div class="d-flex flex-wrap gap-2">
                                ${children.map((ch, chIdx) => {
                                  const chName = typeof ch === 'string' ? ch : ch.name;
                                  return `
                                    <span class="nw-child-chip">
                                      <i class="bi bi-dot text-primary fs-5 lh-1"></i>
                                      <span>${escapeHtml(chName)}</span>
                                      <i class="bi bi-pencil text-primary ms-1" style="cursor:pointer;" title="Edit Child" onclick="adminPanel.editChildCatPrompt('${c.id}', ${sIdx}, ${chIdx})"></i>
                                      <i class="bi bi-x-circle text-danger" style="cursor:pointer;" title="Delete Child" onclick="adminPanel.deleteChildCat('${c.id}', ${sIdx}, ${chIdx})"></i>
                                    </span>`;
                                }).join('')}
                              </div>` : '<small class="text-muted">No child categories yet. Click "+ Child" to add one.</small>'}
                          </div>` : ''}
                      </div>`;
                  }).join('')}</div>` : '<div class="p-3 text-center text-muted small bg-white rounded-3 border">No sub-categories yet. Click "+ Sub Category" above.</div>'}
                </div>` : ''}
            </div>`;
        }).join('') || '<div class="text-center text-muted py-4">No categories match your filter.</div>'}
      </div>`;
  },

  async saveCategory(e) {
    e.preventDefault();
    const f = e.target;
    const existing = this.editingIds.categories ? (app.data.categories || []).find((x) => x.id === this.editingIds.categories) : null;
    const payload = {
      id: this.editingIds.categories || undefined,
      name: f.name.value.trim(),
      slug: f.slug.value.trim() || this.slugify(f.name.value),
      image: f.image.value.trim(),
      active: f.active.value === 'true',
      subCategories: existing ? (existing.subCategories || []) : []
    };
    const res = this.editingIds.categories ? await api.put('admin/categories', payload) : await api.post('admin/categories', payload);
    if (res && res.ok) { this.editingIds.categories = null; await app.refreshBootstrap(); this.render('categories'); showToast('Category saved!'); }
  },

  async updateCategorySubs(cat) {
    const res = await api.put('admin/categories', { id: cat.id, subCategories: cat.subCategories });
    if (res && res.ok) { await app.refreshBootstrap(); this.render('categories'); showToast('Category tree updated!'); }
  },

  addSubCatPrompt(catId) {
    const name = prompt('Enter Sub-Category Name:');
    if (!name || !name.trim()) return;
    const cat = (app.data.categories || []).find((c) => c.id === catId);
    if (!cat) return;
    cat.subCategories = Array.isArray(cat.subCategories) ? [...cat.subCategories] : [];
    cat.subCategories.push({ id: 'sub_' + Date.now(), name: name.trim(), slug: this.slugify(name), children: [] });
    this.expandedCatId = catId;
    this.updateCategorySubs(cat);
  },

  editSubCatPrompt(catId, sIdx) {
    const cat = (app.data.categories || []).find((c) => c.id === catId);
    if (!cat || !cat.subCategories[sIdx]) return;
    const cur = typeof cat.subCategories[sIdx] === 'string' ? { name: cat.subCategories[sIdx], children: [] } : cat.subCategories[sIdx];
    const name = prompt('Edit Sub-Category Name:', cur.name);
    if (!name || !name.trim()) return;
    cat.subCategories[sIdx] = { ...cur, name: name.trim(), slug: this.slugify(name) };
    this.expandedCatId = catId;
    this.updateCategorySubs(cat);
  },

  deleteSubCat(catId, sIdx) {
    if (!confirm('Delete this sub-category?')) return;
    const cat = (app.data.categories || []).find((c) => c.id === catId);
    if (!cat) return;
    cat.subCategories.splice(sIdx, 1);
    this.expandedCatId = catId;
    this.expandedSubKey = null;
    this.updateCategorySubs(cat);
  },

  addChildCatPrompt(catId, sIdx) {
    const name = prompt('Enter Child-Category Name:');
    if (!name || !name.trim()) return;
    const cat = (app.data.categories || []).find((c) => c.id === catId);
    if (!cat || !cat.subCategories[sIdx]) return;
    if (typeof cat.subCategories[sIdx] === 'string') cat.subCategories[sIdx] = { name: cat.subCategories[sIdx], children: [] };
    cat.subCategories[sIdx].children = cat.subCategories[sIdx].children || [];
    cat.subCategories[sIdx].children.push({ id: 'ch_' + Date.now(), name: name.trim(), slug: this.slugify(name) });
    this.expandedCatId = catId;
    this.expandedSubKey = `${catId}::${sIdx}`;
    this.updateCategorySubs(cat);
  },

  editChildCatPrompt(catId, sIdx, chIdx) {
    const cat = (app.data.categories || []).find((c) => c.id === catId);
    const sub = cat && cat.subCategories[sIdx];
    if (!sub || !sub.children || !sub.children[chIdx]) return;
    const curName = typeof sub.children[chIdx] === 'string' ? sub.children[chIdx] : sub.children[chIdx].name;
    const name = prompt('Edit Child-Category Name:', curName);
    if (!name || !name.trim()) return;
    sub.children[chIdx] = { id: 'ch_' + Date.now(), name: name.trim(), slug: this.slugify(name) };
    this.expandedCatId = catId;
    this.expandedSubKey = `${catId}::${sIdx}`;
    this.updateCategorySubs(cat);
  },

  deleteChildCat(catId, sIdx, chIdx) {
    const cat = (app.data.categories || []).find((c) => c.id === catId);
    const sub = cat && cat.subCategories[sIdx];
    if (!sub || !sub.children) return;
    sub.children.splice(chIdx, 1);
    this.expandedCatId = catId;
    this.expandedSubKey = `${catId}::${sIdx}`;
    this.updateCategorySubs(cat);
  },

  // ==================== 8. VARIANT MANAGEMENT ====================
  tabVariants() {
    const all = app.data.variants || [];
    const f = this.filters.variants;
    const editItem = this.editingIds.variants ? all.find((x) => x.id === this.editingIds.variants) : null;
    const pills = [
      { id: 'all', label: 'All Attributes', count: all.length },
      { id: 'Color', label: 'Color', count: all.filter((x) => x.name === 'Color').length },
      { id: 'Size', label: 'Size', count: all.filter((x) => x.name === 'Size').length },
      { id: 'Storage', label: 'Storage', count: all.filter((x) => x.name === 'Storage').length }
    ];
    let list = f.pill === 'all' ? all : all.filter((x) => x.name === f.pill);
    if (f.search) list = list.filter((x) => (x.name + ' ' + x.values).toLowerCase().includes(f.search.toLowerCase()));

    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-sliders text-success me-2"></i>Variant Management</h5>
        <input class="form-control form-control-sm" style="width:200px;" placeholder="Search variants..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('variants', this.value, 'variants')" />
      </div>
      ${this.renderFilterPills('variants', pills, 'variants')}

      <form class="p-3 bg-light rounded-4 border mb-4" onsubmit="adminPanel.saveVariantAttr(event)">
        <div class="row g-2 align-items-end">
          <div class="col-md-3">
            <label class="form-label small fw-bold">Attribute Type *</label>
            <select name="name" class="form-select form-select-sm">
              ${['Color', 'Size', 'Storage', 'RAM', 'Weight', 'Edition'].map((t) => `<option value="${t}" ${editItem?.name === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-7">
            <label class="form-label small fw-bold">Values (Comma separated) *</label>
            <input required name="values" class="form-control form-control-sm" value="${escapeHtml(editItem?.values || '')}" placeholder="e.g. Red, Blue, Matte Black OR 64GB, 128GB, 256GB" />
          </div>
          <div class="col-md-2">
            <button class="btn nw-btn-green btn-sm w-100">${editItem ? 'Update' : 'Save Variant'}</button>
          </div>
        </div>
      </form>

      <div class="d-grid gap-2">
        ${list.map((v) => `
          <div class="p-3 border rounded-4 bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <span class="badge bg-success me-2">${escapeHtml(v.name)}</span>
              ${String(v.values || '').split(',').map((val) => `<span class="badge bg-light text-dark border me-1">${escapeHtml(val.trim())}</span>`).join('')}
            </div>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-primary" onclick="adminPanel.editingIds.variants='${v.id}'; adminPanel.render('variants')"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteCol('variants', '${v.id}', 'variants')"><i class="bi bi-trash"></i></button>
            </div>
          </div>`).join('')}
      </div>`;
  },

  async saveVariantAttr(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.variants || undefined, name: f.name.value, values: f.values.value.trim(), active: true };
    const res = this.editingIds.variants ? await api.put('admin/variants', payload) : await api.post('admin/variants', payload);
    if (res && res.ok) { this.editingIds.variants = null; await app.refreshBootstrap(); this.render('variants'); showToast('Variant attribute saved!'); }
  },

  // ==================== 9. BANNER MANAGEMENT ====================
  tabBanners() {
    const all = app.data.banners || [];
    const f = this.filters.banners;
    const pills = [
      { id: 'all', label: 'All Banners', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length },
      { id: 'inactive', label: 'Inactive', count: all.filter((x) => x.active === false).length }
    ];
    const list = all.filter((x) => f.pill === 'all' ? true : f.pill === 'active' ? x.active !== false : x.active === false);
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-images text-success me-2"></i>Banner Management (${list.length})</h5>
        <button type="button" class="btn nw-btn-orange btn-sm fw-bold px-3" onclick="adminPanel.openBannerModal(null)"><i class="bi bi-plus-circle me-1"></i>Add New Banner</button>
      </div>
      ${this.renderFilterPills('banners', pills, 'banners')}
      <div class="row g-3">
        ${list.map((b) => `
          <div class="col-6 col-md-4 col-lg-3">
            <div class="nw-compact-card h-100 d-flex flex-column">
              ${b.image ? `<img src="${escapeHtml(b.image)}" alt="" class="nw-compact-card-img" />` : `<div class="nw-compact-card-img d-flex align-items-center justify-content-center text-muted small" style="background:${escapeHtml(b.bg || '#e2e8f0')};"><i class="bi bi-image fs-3"></i></div>`}
              <div class="p-2 flex-grow-1 small">
                <div class="d-flex justify-content-between align-items-start gap-1">
                  <strong class="text-truncate">${escapeHtml(b.title)}</strong>
                  <span class="badge ${b.active !== false ? 'bg-success' : 'bg-secondary'}" style="font-size:0.62rem;">${b.active !== false ? 'Active' : 'Off'}</span>
                </div>
                <div class="text-muted text-truncate" style="font-size:0.74rem;">${escapeHtml(b.subtitle || '')}</div>
              </div>
              <div class="p-2 border-top bg-light d-flex justify-content-end gap-1">
                <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.openBannerModal('${b.id}')"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('banners', '${b.id}', 'banners')"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>`).join('') || '<div class="col-12 text-center text-muted py-4 border rounded-4 bg-white">No banners found.</div>'}
      </div>`;
  },

  openBannerModal(id) {
    this.editingIds.banners = id || null;
    const item = id ? (app.data.banners || []).find((x) => x.id === id) : null;
    const html = `
      <div class="modal fade" id="bannerFormModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <form class="modal-content border-0 rounded-4 overflow-hidden shadow-lg" onsubmit="adminPanel.saveBanner(event)">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold">${item ? 'Edit Banner' : 'Add New Banner'}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6"><label class="form-label small fw-bold">Banner Headline *</label><input required name="title" class="form-control form-control-sm" value="${escapeHtml(item?.title || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold">Subtitle</label><input name="subtitle" class="form-control form-control-sm" value="${escapeHtml(item?.subtitle || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Button Text</label><input name="cta" class="form-control form-control-sm" value="${escapeHtml(item?.cta || 'Shop Now')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Link / Slug</label><input name="link" class="form-control form-control-sm" value="${escapeHtml(item?.link || '/products.html')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Status</label><select name="active" class="form-select form-select-sm"><option value="true" ${(!item || item.active !== false) ? 'selected' : ''}>Active</option><option value="false" ${item?.active === false ? 'selected' : ''}>Inactive</option></select></div>
                <div class="col-md-6"><label class="form-label small fw-bold">Image URL</label><input id="bn-img-url" name="image" class="form-control form-control-sm" value="${escapeHtml(item?.image || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold">Upload Image</label><input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.readFileToInput(event, 'bn-img-url')" /></div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn nw-btn-green btn-sm fw-bold px-4">${item ? 'Update Banner' : 'Save Banner'}</button>
            </div>
          </form>
        </div>
      </div>`;
    const modalEl = this.ensureBodyModal('bannerFormModal', html);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  },

  async saveBanner(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.banners || undefined, title: f.title.value, subtitle: f.subtitle.value, cta: f.cta.value, link: f.link.value, image: f.image.value, active: f.active.value === 'true' };
    const res = this.editingIds.banners ? await api.put('admin/banners', payload) : await api.post('admin/banners', payload);
    if (res && res.ok) {
      this.editingIds.banners = null;
      const m = document.getElementById('bannerFormModal'); if (m) bootstrap.Modal.getOrCreateInstance(m).hide();
      await app.refreshBootstrap(); this.render('banners'); showToast('Banner saved!', 'success');
    } else showToast((res && res.error) || 'Failed to save banner', 'danger');
  },

  // ==================== 10. POPUP MANAGEMENT (WITH SIZE MANAGEMENT) ====================
  tabPopups() {
    const all = app.data.popups || [];
    const f = this.filters.popups;
    const pills = [
      { id: 'all', label: 'All Popups', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length }
    ];
    const list = f.pill === 'active' ? all.filter((x) => x.active !== false) : all;
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-window-stack text-success me-2"></i>Popup Management (${list.length})</h5>
        <button type="button" class="btn nw-btn-orange btn-sm fw-bold px-3" onclick="adminPanel.openPopupModal(null)"><i class="bi bi-plus-circle me-1"></i>Add New Popup</button>
      </div>
      ${this.renderFilterPills('popups', pills, 'popups')}
      <div class="row g-3">
        ${list.map((p) => `
          <div class="col-6 col-md-4 col-lg-3">
            <div class="nw-compact-card h-100 d-flex flex-column">
              ${p.image ? `<img src="${escapeHtml(p.image)}" alt="" class="nw-compact-card-img" />` : `<div class="nw-compact-card-img d-flex align-items-center justify-content-center text-muted small bg-light"><i class="bi bi-window-stack fs-3"></i></div>`}
              <div class="p-2 flex-grow-1 small">
                <div class="d-flex justify-content-between align-items-start gap-1">
                  <strong class="text-truncate">${escapeHtml(p.title)}</strong>
                  <span class="badge ${p.active !== false ? 'bg-success' : 'bg-secondary'}" style="font-size:0.62rem;">${p.active !== false ? 'Active' : 'Off'}</span>
                </div>
                <div class="text-muted text-truncate" style="font-size:0.74rem;">${escapeHtml(p.body || '')}</div>
                <span class="badge bg-info-subtle text-dark mt-1" style="font-size:0.65rem;">Size: ${escapeHtml(p.size || 'md')}</span>
              </div>
              <div class="p-2 border-top bg-light d-flex justify-content-end gap-1">
                <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.openPopupModal('${p.id}')"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('popups', '${p.id}', 'popups')"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>`).join('') || '<div class="col-12 text-center text-muted py-4 border rounded-4 bg-white">No popups found.</div>'}
      </div>`;
  },

  openPopupModal(id) {
    this.editingIds.popups = id || null;
    const item = id ? (app.data.popups || []).find((x) => x.id === id) : null;
    const html = `
      <div class="modal fade" id="popupFormModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <form class="modal-content border-0 rounded-4 overflow-hidden shadow-lg" onsubmit="adminPanel.savePopup(event)">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold">${item ? 'Edit Popup' : 'Add New Popup'}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6"><label class="form-label small fw-bold">Popup Title *</label><input required name="title" class="form-control form-control-sm" value="${escapeHtml(item?.title || '')}" /></div>
                <div class="col-md-3"><label class="form-label small fw-bold">Promo Code</label><input name="code" class="form-control form-control-sm" value="${escapeHtml(item?.code || '')}" /></div>
                <div class="col-md-3"><label class="form-label small fw-bold">Popup Size</label><select name="size" class="form-select form-select-sm"><option value="sm" ${item?.size === 'sm' ? 'selected' : ''}>Small</option><option value="md" ${(!item || item.size === 'md') ? 'selected' : ''}>Medium</option><option value="lg" ${item?.size === 'lg' ? 'selected' : ''}>Large</option><option value="xl" ${item?.size === 'xl' ? 'selected' : ''}>Extra Large</option></select></div>
                <div class="col-md-9"><label class="form-label small fw-bold">Popup Message *</label><input required name="body" class="form-control form-control-sm" value="${escapeHtml(item?.body || '')}" /></div>
                <div class="col-md-3"><label class="form-label small fw-bold">Status</label><select name="active" class="form-select form-select-sm"><option value="true" ${(!item || item.active !== false) ? 'selected' : ''}>Active</option><option value="false" ${item?.active === false ? 'selected' : ''}>Inactive</option></select></div>
                <div class="col-md-4"><label class="form-label small fw-bold">CTA Button</label><input name="ctaText" class="form-control form-control-sm" value="${escapeHtml(item?.ctaText || 'Shop Now')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Image URL</label><input id="pop-img-url" name="image" class="form-control form-control-sm" value="${escapeHtml(item?.image || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">Upload Image</label><input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.readFileToInput(event, 'pop-img-url')" /></div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn nw-btn-green btn-sm fw-bold px-4">${item ? 'Update Popup' : 'Save Popup'}</button>
            </div>
          </form>
        </div>
      </div>`;
    const modalEl = this.ensureBodyModal('popupFormModal', html);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  },

  async savePopup(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.popups || undefined, title: f.title.value, code: f.code.value, size: f.size.value, body: f.body.value, ctaText: f.ctaText.value, image: f.image.value, active: f.active.value === 'true' };
    const res = this.editingIds.popups ? await api.put('admin/popups', payload) : await api.post('admin/popups', payload);
    if (res && res.ok) {
      this.editingIds.popups = null;
      const m = document.getElementById('popupFormModal'); if (m) bootstrap.Modal.getOrCreateInstance(m).hide();
      await app.refreshBootstrap(); this.render('popups'); showToast('Popup saved!', 'success');
    } else showToast((res && res.error) || 'Failed to save popup', 'danger');
  },

  // ==================== 11. ORDERS LIST & 13. ADD ORDER / CUSTOM ORDER BUILDER ====================
  getOrderStatusClass(status) {
    const map = {
      Pending: 'nw-st-pending',
      Confirmed: 'nw-st-confirmed',
      Processing: 'nw-st-processing',
      Shipped: 'nw-st-shipped',
      Delivered: 'nw-st-delivered',
      Cancelled: 'nw-st-cancelled'
    };
    return map[status] || 'nw-st-pending';
  },

  getPayStatusClass(ps) {
    const s = String(ps || '').toLowerCase();
    if (s === 'paid') return 'nw-pay-paid';
    if (s.includes('pending')) return 'nw-pay-pending';
    return 'nw-pay-unpaid';
  },

  tabOrders() {
    const all = this.overview.orders || [];
    const f = this.filters.orders;
    const norm = (s) => String(s || '').trim().toLowerCase();
    const curPill = norm(f.pill || 'all');
    const pills = [
      { id: 'all', label: 'All', count: all.length },
      { id: 'Pending', label: 'Pending', count: all.filter((o) => norm(o.status) === 'pending').length },
      { id: 'Pending Process', label: 'Pending Process', count: all.filter((o) => norm(o.status) === 'pending process').length },
      { id: 'Confirmed', label: 'Confirmed', count: all.filter((o) => norm(o.status) === 'confirmed').length },
      { id: 'Processing', label: 'Processing', count: all.filter((o) => norm(o.status) === 'processing').length },
      { id: 'Shipped', label: 'Shipped', count: all.filter((o) => norm(o.status) === 'shipped').length },
      { id: 'Delivered', label: 'Delivered', count: all.filter((o) => norm(o.status) === 'delivered').length },
      { id: 'Returned', label: 'Returned', count: all.filter((o) => norm(o.status) === 'returned').length },
      { id: 'Cancelled', label: 'Cancelled', count: all.filter((o) => norm(o.status) === 'cancelled').length },
      { id: 'Unpaid', label: 'Unpaid', count: all.filter((o) => norm(o.paymentStatus) !== 'paid' && !['cancelled', 'returned'].includes(norm(o.status))).length },
      { id: 'Paid', label: 'Paid', count: all.filter((o) => norm(o.paymentStatus) === 'paid').length }
    ];

    let list = [...all];
    if (curPill === 'unpaid') list = list.filter((o) => norm(o.paymentStatus) !== 'paid' && !['cancelled', 'returned'].includes(norm(o.status)));
    else if (curPill === 'paid') list = list.filter((o) => norm(o.paymentStatus) === 'paid');
    else if (curPill && curPill !== 'all') list = list.filter((o) => norm(o.status) === curPill);

    if (f.search && String(f.search).trim()) {
      const q = String(f.search).trim().toLowerCase();
      list = list.filter((o) => (String(o.id || '') + ' ' + String(o.customerName || '') + ' ' + String(o.phone || '') + ' ' + String(o.txId || '') + ' ' + String(o.address || '')).toLowerCase().includes(q));
    }

    const paidTotal = all.filter((o) => String(o.paymentStatus).toLowerCase() === 'paid').reduce((s, o) => s + Number(o.total || 0), 0);
    const pendingCnt = all.filter((o) => o.status === 'Pending').length;
    const transitCnt = all.filter((o) => ['Confirmed', 'Processing', 'Shipped'].includes(o.status)).length;
    const deliveredCnt = all.filter((o) => o.status === 'Delivered').length;

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0"><i class="bi bi-bag-check text-success me-2"></i>Orders List (${list.length})</h5>
          <small class="text-muted">Color-coded digital order table with Quick View, Edit, Voucher &amp; Status controls</small>
        </div>
        <div class="d-flex flex-wrap gap-2 w-100 w-md-auto justify-content-md-end" style="max-width:360px;">
          <input id="orders-search-input" class="form-control form-control-sm" style="flex:1 1 180px;min-width:140px;" placeholder="Search ID, Phone, TxID..." value="${escapeHtml(f.search)}" oninput="adminPanel.filterOrdersLive(this.value)" />
          <button class="btn nw-btn-orange btn-sm text-nowrap" onclick="adminPanel.orderBuilder={search:'',items:[],discount:0,deliveryFee:90,isCustom:false}; adminPanel.render('add-order')">+ Add Order</button>
        </div>
      </div>

      <div class="row g-2 mb-3">
        <div class="col-6 col-md-3">
          <div class="nw-mini-stat" style="background:linear-gradient(135deg,#0F172A,#1E293B);">
            <small class="text-white-50 d-block">Pending Orders</small>
            <span class="fs-5 fw-bold text-warning">${pendingCnt}</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-mini-stat" style="background:linear-gradient(135deg,#1E3A8A,#3B82F6);">
            <small class="text-white-50 d-block">Active / In-Transit</small>
            <span class="fs-5 fw-bold">${transitCnt}</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-mini-stat" style="background:linear-gradient(135deg,#065F46,#10B981);">
            <small class="text-white-50 d-block">Delivered</small>
            <span class="fs-5 fw-bold">${deliveredCnt}</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="nw-mini-stat" style="background:linear-gradient(135deg,#7C2D12,#EA580C);">
            <small class="text-white-50 d-block">Paid Revenue</small>
            <span class="fs-5 fw-bold">৳${paidTotal.toLocaleString()}</span>
          </div>
        </div>
      </div>

      ${this.renderFilterPills('orders', pills, 'orders')}

      <div class="nw-order-table-wrap nw-admin-reveal">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0 nw-order-table small">
            <thead>
              <tr>
                <th>Order ID<br/><span class="fw-normal text-white-50">Date &amp; Time</span><br/><span class="fw-normal text-white-50">Source</span></th>
                <th>Customer Name<br/><span class="fw-normal text-white-50">Phone &amp; Address</span></th>
                <th>Product Name<br/><span class="fw-normal text-white-50">(Color | Size)</span></th>
                <th>Total Amount<br/><span class="fw-normal text-white-50">Total Qty</span></th>
                <th>Payment Method<br/><span class="fw-normal text-white-50">Trans ID</span></th>
                <th>Payment Status</th>
                <th>Order Status</th>
                <th class="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((o) => {
                const items = Array.isArray(o.items) ? o.items : [];
                const totalQty = items.reduce((s, it) => s + Number(it.qty || 1), 0);
                const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleString() : 'N/A';
                return `
                  <tr class="nw-order-row" data-status="${escapeHtml(o.status)}">
                    <td>
                      <span class="nw-order-id-pill d-inline-block mb-1">${escapeHtml(o.id)}</span>${this.copyBtn(o.id, 'Order ID')}<br/>
                      <small class="text-muted text-nowrap d-block">${escapeHtml(dateStr)}</small>
                      <span class="badge bg-info-subtle text-dark border mt-1" style="font-size:0.68rem;"><i class="bi bi-signpost-2 me-1"></i>${escapeHtml(o.source || (o.email ? o.customerName : 'Guest'))}</span>
                    </td>
                    <td style="min-width:170px;">
                      <div class="fw-bold text-dark">${escapeHtml(o.customerName)}${this.copyBtn(`${o.customerName} | ${o.phone || ''} | ${o.address || ''}`, 'Customer Info')}</div>
                      <div class="text-primary fw-semibold text-nowrap">${escapeHtml(o.phone || 'N/A')}${o.phone ? this.copyBtn(o.phone, 'Phone') : ''}</div>
                      <div class="text-muted" style="font-size:0.75rem;">${escapeHtml(o.address || '')}${o.deliveryArea ? ' • ' + escapeHtml(o.deliveryArea) : ''}</div>
                    </td>
                    <td style="min-width:185px;">
                      ${items.map((it) => {
                        const varText = it.variant ? String(it.variant).replace(/\s*[,\/]\s*/g, ' | ') : 'Standard';
                        return `
                          <div class="mb-1">
                            <span class="fw-semibold text-dark">${escapeHtml(it.name)}</span> <span class="text-muted">×${it.qty}</span><br/>
                            <span class="badge bg-light text-secondary border" style="font-size:0.68rem;">(${escapeHtml(varText)})</span>
                          </div>`;
                      }).join('') || '<span class="text-muted">No items</span>'}
                    </td>
                    <td class="text-nowrap">
                      <div class="fw-bold text-success fs-6">৳${Number(o.total || 0).toLocaleString()}</div>
                      <span class="badge bg-dark-subtle text-dark rounded-pill">${totalQty} pcs</span>
                    </td>
                    <td>
                      <div class="fw-semibold text-dark">${escapeHtml(o.paymentMethod || 'COD')}</div>
                      <div class="text-muted text-nowrap" style="font-size:0.75rem;">${o.txId ? `Tx: <code class="text-primary">${escapeHtml(o.txId)}</code>${this.copyBtn(o.txId, 'TxID')}` : '—'}</div>
                    </td>
                    <td>
                      <span class="nw-status-badge ${this.getPayStatusClass(o.paymentStatus)} mb-1">${escapeHtml(o.paymentStatus || 'Unpaid')}</span>
                      <select class="form-select form-select-sm" style="min-width:115px;font-size:0.74rem;" onchange="adminPanel.updateOrderField('${o.id}', {paymentStatus: this.value})">
                        ${['Unpaid', 'Pending Verification', 'Paid'].map((ps) => `<option value="${ps}" ${o.paymentStatus === ps ? 'selected' : ''}>${ps}</option>`).join('')}
                      </select>
                    </td>
                    <td>
                      <span class="nw-status-badge ${this.getOrderStatusClass(o.status)} mb-1">${escapeHtml(o.status)}</span>
                      <select class="form-select form-select-sm" style="min-width:110px;font-size:0.74rem;" onchange="adminPanel.updateOrderField('${o.id}', {status: this.value, digitalApproved: ['Confirmed','Processing','Shipped','Delivered'].includes(this.value)})">
                        ${['Pending', 'Pending Process', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Returned', 'Cancelled'].map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                      </select>
                    </td>
                    <td>
                      <div class="nw-action-grid">
                        <button class="btn btn-outline-primary" onclick="adminPanel.openEditOrderModal('${o.id}')"><i class="bi bi-pencil me-1"></i>Edit</button>
                        <a href="/print.html?order=${encodeURIComponent(o.id)}" target="_blank" class="btn btn-outline-dark"><i class="bi bi-receipt me-1"></i>Voucher</a>
                        <button class="btn btn-outline-info" onclick="adminPanel.openQuickViewOrderModal('${o.id}')"><i class="bi bi-eye me-1"></i>Quick View</button>
                        <button class="btn btn-outline-danger" onclick="adminPanel.deleteOrder('${o.id}')"><i class="bi bi-trash me-1"></i>Delete</button>
                      </div>
                    </td>
                  </tr>`;
              }).join('') || '<tr><td colspan="8" class="text-center text-muted py-4">No orders match filter.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  },

  ensureOrderModal() {
    let el = document.getElementById('nwAdminOrderModal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'nwAdminOrderModal';
      el.className = 'modal fade';
      el.tabIndex = -1;
      el.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
            <div class="modal-header text-white" style="background:linear-gradient(135deg,#0F172A,#064E3B);">
              <h5 class="modal-title fw-bold" id="nwOrderModalTitle">Order Details</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4" id="nwOrderModalBody"></div>
          </div>
        </div>`;
      document.body.appendChild(el);
    }
    return el;
  },

  openQuickViewOrderModal(id) {
    const o = (this.overview.orders || []).find((x) => x.id === id);
    if (!o) return;
    const modalEl = this.ensureOrderModal();
    document.getElementById('nwOrderModalTitle').innerHTML = `<i class="bi bi-eye me-2"></i>Quick View — ${escapeHtml(o.id)}`;
    const items = Array.isArray(o.items) ? o.items : [];
    const totalQty = items.reduce((s, it) => s + Number(it.qty || 1), 0);
    document.getElementById('nwOrderModalBody').innerHTML = `
      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <div class="p-3 rounded-4 bg-light border h-100 small">
            <div class="fw-bold text-success mb-1"><i class="bi bi-person-circle me-1"></i>Customer Information</div>
            <div><strong>Order ID:</strong> ${escapeHtml(o.id)}${this.copyBtn(o.id, 'Order ID')}</div>
            <div><strong>Name:</strong> ${escapeHtml(o.customerName)}${this.copyBtn(`${o.customerName} | ${o.phone || ''} | ${o.address || ''}`, 'Customer Info')}</div>
            <div><strong>Phone:</strong> ${escapeHtml(o.phone || 'N/A')}${o.phone ? this.copyBtn(o.phone, 'Phone') : ''}</div>
            <div><strong>Address:</strong> ${escapeHtml(o.address || '')}${o.address ? this.copyBtn(o.address, 'Address') : ''}</div>
            <div><strong>Area:</strong> ${escapeHtml(o.deliveryArea || '')}</div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="p-3 rounded-4 bg-light border h-100 small">
            <div class="fw-bold text-primary mb-1"><i class="bi bi-credit-card me-1"></i>Payment &amp; Status</div>
            <div><strong>Date:</strong> ${o.createdAt ? new Date(o.createdAt).toLocaleString() : 'N/A'}</div>
            <div><strong>Method:</strong> ${escapeHtml(o.paymentMethod || 'COD')} ${o.txId ? `(Tx: <code>${escapeHtml(o.txId)}</code>${this.copyBtn(o.txId, 'TxID')})` : ''}</div>
            <div class="mt-1">
              <span class="nw-status-badge ${this.getPayStatusClass(o.paymentStatus)} me-1">${escapeHtml(o.paymentStatus || 'Unpaid')}</span>
              <span class="nw-status-badge ${this.getOrderStatusClass(o.status)}">${escapeHtml(o.status)}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="table-responsive border rounded-4 mb-3">
        <table class="table table-sm align-middle mb-0 small">
          <thead class="table-light"><tr><th>Product</th><th>(Color | Size)</th><th class="text-center">Qty</th><th class="text-end">Price</th><th class="text-end">Subtotal</th></tr></thead>
          <tbody>
            ${items.map((it) => `
              <tr>
                <td class="fw-semibold">${escapeHtml(it.name)}</td>
                <td><span class="badge bg-light text-secondary border">${escapeHtml(it.variant ? String(it.variant).replace(/\s*[,\/]\s*/g, ' | ') : 'Standard')}</span></td>
                <td class="text-center fw-bold">${it.qty}</td>
                <td class="text-end">৳${Number(it.price).toLocaleString()}</td>
                <td class="text-end fw-bold">৳${(Number(it.price) * Number(it.qty)).toLocaleString()}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="d-flex flex-wrap justify-content-between align-items-center bg-light p-3 rounded-4 border">
        <div class="small">
          <strong>Total Qty:</strong> ${totalQty} pcs &bull;
          <strong>Delivery:</strong> ৳${Number(o.deliveryFee || 0).toLocaleString()} &bull;
          <strong>Discount:</strong> ৳${Number(o.discount || 0).toLocaleString()}
        </div>
        <div class="fs-5 fw-bold text-success">Grand Total: ৳${Number(o.total || 0).toLocaleString()}</div>
      </div>
      <div class="d-flex justify-content-end gap-2 mt-3">
        <a href="/print.html?order=${encodeURIComponent(o.id)}" target="_blank" class="btn btn-dark btn-sm"><i class="bi bi-printer me-1"></i>Print Voucher</a>
        <button class="btn nw-btn-green btn-sm" onclick="bootstrap.Modal.getInstance(document.getElementById('nwAdminOrderModal')).hide(); adminPanel.openEditOrderModal('${o.id}')"><i class="bi bi-pencil me-1"></i>Edit Order</button>
      </div>`;
    new bootstrap.Modal(modalEl).show();
  },

  openEditOrderModal(id) {
    const o = (this.overview.orders || []).find((x) => x.id === id);
    if (!o) return;
    const modalEl = this.ensureOrderModal();
    document.getElementById('nwOrderModalTitle').innerHTML = `<i class="bi bi-pencil-square me-2"></i>Edit Order — ${escapeHtml(o.id)}`;
    document.getElementById('nwOrderModalBody').innerHTML = `
      <form onsubmit="adminPanel.saveOrderEditModal(event, '${o.id}')" class="row g-3 small">
        <div class="col-md-6"><label class="form-label fw-bold">Customer Name *</label><input required name="customerName" class="form-control form-control-sm" value="${escapeHtml(o.customerName || '')}" /></div>
        <div class="col-md-6"><label class="form-label fw-bold">Phone *</label><input required name="phone" class="form-control form-control-sm" value="${escapeHtml(o.phone || '')}" /></div>
        <div class="col-md-8"><label class="form-label fw-bold">Address *</label><input required name="address" class="form-control form-control-sm" value="${escapeHtml(o.address || '')}" /></div>
        <div class="col-md-4"><label class="form-label fw-bold">Delivery Area</label><input name="deliveryArea" class="form-control form-control-sm" value="${escapeHtml(o.deliveryArea || '')}" /></div>
        <div class="col-md-4"><label class="form-label fw-bold">Payment Method</label><input name="paymentMethod" class="form-control form-control-sm" value="${escapeHtml(o.paymentMethod || '')}" /></div>
        <div class="col-md-4"><label class="form-label fw-bold">Trans ID (TxID)</label><input name="txId" class="form-control form-control-sm" value="${escapeHtml(o.txId || '')}" /></div>
        <div class="col-md-4">
          <label class="form-label fw-bold">Payment Status</label>
          <select name="paymentStatus" class="form-select form-select-sm">
            ${['Unpaid', 'Pending Verification', 'Paid'].map((ps) => `<option value="${ps}" ${o.paymentStatus === ps ? 'selected' : ''}>${ps}</option>`).join('')}
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label fw-bold">Order Status</label>
          <select name="status" class="form-select form-select-sm">
            ${['Pending', 'Pending Process', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Returned', 'Cancelled'].map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
        <div class="col-md-4"><label class="form-label fw-bold">Delivery Fee (৳)</label><input type="number" name="deliveryFee" class="form-control form-control-sm" value="${Number(o.deliveryFee || 0)}" /></div>
        <div class="col-md-4"><label class="form-label fw-bold">Discount (৳)</label><input type="number" name="discount" class="form-control form-control-sm" value="${Number(o.discount || 0)}" /></div>
        <div class="col-12 d-flex justify-content-end gap-2 mt-2">
          <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
          <button class="btn nw-btn-green btn-sm px-4">Save Order Changes</button>
        </div>
      </form>`;
    new bootstrap.Modal(modalEl).show();
  },

  async saveOrderEditModal(e, id) {
    e.preventDefault();
    const f = e.target;
    const o = (this.overview.orders || []).find((x) => x.id === id);
    const subtotal = o ? Number(o.subtotal || (o.items || []).reduce((s, it) => s + Number(it.price) * Number(it.qty), 0)) : 0;
    const deliveryFee = Number(f.deliveryFee.value || 0);
    const discount = Number(f.discount.value || 0);
    const total = Math.max(0, subtotal - discount + deliveryFee);
    const status = f.status.value;
    const res = await api.put('admin/orders', {
      id,
      customerName: f.customerName.value.trim(),
      phone: f.phone.value.trim(),
      address: f.address.value.trim(),
      deliveryArea: f.deliveryArea.value.trim(),
      paymentMethod: f.paymentMethod.value.trim(),
      txId: f.txId.value.trim(),
      paymentStatus: f.paymentStatus.value,
      status,
      digitalApproved: ['Confirmed', 'Processing', 'Shipped', 'Delivered'].includes(status),
      deliveryFee,
      discount,
      total
    });
    if (res && res.ok) {
      const modalEl = document.getElementById('nwAdminOrderModal');
      if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
      showToast('Order updated!');
      this.render('orders');
    }
  },

  async updateOrderField(id, patch) {
    const res = await api.put('admin/orders', { id, ...patch });
    if (res && res.ok) { showToast('Order updated!'); this.render('orders'); }
  },

  async deleteOrder(id) {
    if (!confirm('Delete this order?')) return;
    const res = await api.del(`admin/orders?id=${encodeURIComponent(id)}`, { id });
    if (res && res.ok) { showToast('Order deleted!'); await this.render('orders', true); } else showToast((res && res.error) || 'Delete failed!', 'danger');
  },

  tabOrderBuilder(isCustom = false) {
    this.orderBuilder.isCustom = isCustom;
    const q = (this.orderBuilder.search || '').toLowerCase();
    const matches = q ? (app.data.products || []).filter((p) => (p.name + ' ' + p.sku).toLowerCase().includes(q)).slice(0, 8) : (app.data.products || []).slice(0, 6);
    const subtotal = this.orderBuilder.items.reduce((s, it) => s + Number(it.price) * Number(it.qty), 0);
    const grand = Math.max(0, subtotal - Number(this.orderBuilder.discount || 0) + Number(this.orderBuilder.deliveryFee || 0));

    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-bag-plus text-success me-2"></i>${isCustom ? 'Create Custom Order' : 'Add New Order'}</h5>
        <button class="btn btn-sm btn-outline-secondary" onclick="adminPanel.render('${isCustom ? 'custom-orders' : 'orders'}')">← Back</button>
      </div>

      <div class="row g-3">
        <div class="col-lg-6">
          <div class="p-3 border rounded-4 bg-light mb-3">
            <label class="form-label small fw-bold">Search &amp; Select Products</label>
            <input class="form-control form-control-sm mb-2" placeholder="Search product name or SKU..." value="${escapeHtml(this.orderBuilder.search)}" oninput="adminPanel.orderBuilder.search=this.value; adminPanel.render('${isCustom ? 'add-custom-order' : 'add-order'}')" />
            <div class="d-grid gap-1" style="max-height:240px; overflow-y:auto;">
              ${matches.map((p) => `
                <div class="d-flex justify-content-between align-items-center bg-white p-2 rounded-3 border small">
                  <div class="text-truncate" style="max-width:220px;"><strong>${escapeHtml(p.name)}</strong><br/><small class="text-muted">৳${p.price} • ${escapeHtml(p.sku)}</small></div>
                  <button type="button" class="btn btn-xs nw-btn-green" onclick="adminPanel.addBuilderItem('${p.id}')">+ Add</button>
                </div>`).join('')}
            </div>
          </div>

          <div class="p-3 border rounded-4 bg-white">
            <h6 class="fw-bold small mb-2">Selected Items (${this.orderBuilder.items.length})</h6>
            ${this.orderBuilder.items.map((it, idx) => `
              <div class="d-flex justify-content-between align-items-center border-bottom py-1 small">
                <span>${escapeHtml(it.name)} × ${it.qty}</span>
                <div>
                  <strong class="text-success me-2">৳${Number(it.price) * Number(it.qty)}</strong>
                  <button class="btn btn-xs btn-outline-danger" onclick="adminPanel.orderBuilder.items.splice(${idx},1); adminPanel.render('${isCustom ? 'add-custom-order' : 'add-order'}')">×</button>
                </div>
              </div>`).join('') || '<small class="text-muted">No products selected yet.</small>'}
          </div>
        </div>

        <div class="col-lg-6">
          <form class="p-3 border rounded-4 bg-white" onsubmit="adminPanel.submitOrderBuilder(event)">
            <div class="row g-2">
              <div class="col-md-6"><label class="form-label small fw-bold">Customer Name *</label><input required name="customerName" class="form-control form-control-sm" /></div>
              <div class="col-md-6"><label class="form-label small fw-bold">Mobile *</label><input required name="phone" class="form-control form-control-sm" /></div>
              <div class="col-md-6">
                <label class="form-label small fw-bold">Delivery Area</label>
                <select name="deliveryArea" class="form-select form-select-sm" onchange="adminPanel.orderBuilder.deliveryFee=Number(this.selectedOptions[0].dataset.fee); document.getElementById('ob-grand').textContent='৳'+Math.max(0,${subtotal}-adminPanel.orderBuilder.discount+adminPanel.orderBuilder.deliveryFee).toLocaleString();">
                  ${(app.data.deliveryAreas || []).map((d) => `<option value="${escapeHtml(d.name)}" data-fee="${d.fee}">${escapeHtml(d.name)} (৳${d.fee})</option>`).join('')}
                  ${(app.data.deliveryAreas || []).some((d) => String(d.name || '').toLowerCase() === 'cash receive from office') ? '' : '<option value="Cash Receive From Office" data-fee="0">Cash Receive From Office (৳0)</option>'}
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-bold">Payment Method</label>
                <select name="paymentMethod" class="form-select form-select-sm" onchange="const ps=this.form.paymentStatus; if(this.value==='Cash Receive From Office'&&ps) ps.value='Paid';">
                  ${(app.data.paymentMethods || []).map((m) => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)}</option>`).join('')}
                  ${(app.data.paymentMethods || []).some((m) => String(m.name || '').toLowerCase() === 'cash receive from office') ? '' : '<option value="Cash Receive From Office">Cash Receive From Office</option>'}
                </select>
              </div>
              <div class="col-12"><label class="form-label small fw-bold">Full Address *</label><textarea required name="address" rows="2" class="form-control form-control-sm"></textarea></div>
              <div class="col-md-6"><label class="form-label small fw-bold">Extra Discount (৳)</label><input type="number" name="discount" class="form-control form-control-sm" value="${this.orderBuilder.discount}" oninput="adminPanel.orderBuilder.discount=Number(this.value||0); document.getElementById('ob-grand').textContent='৳'+Math.max(0,${subtotal}-adminPanel.orderBuilder.discount+adminPanel.orderBuilder.deliveryFee).toLocaleString();" /></div>
              <div class="col-md-6"><label class="form-label small fw-bold">Payment Status</label><select name="paymentStatus" class="form-select form-select-sm"><option value="Unpaid">Unpaid</option><option value="Paid">Paid</option></select></div>
              <div class="col-12 p-2 bg-light rounded-3 d-flex justify-content-between align-items-center mt-2">
                <span class="fw-bold small">Grand Total:</span>
                <span class="fs-5 fw-bold text-success" id="ob-grand">৳${grand.toLocaleString()}</span>
              </div>
              <div class="col-12 mt-2"><button class="btn nw-btn-orange w-100 fw-bold">Create Order</button></div>
            </div>
          </form>
        </div>
      </div>`;
  },

  addBuilderItem(prodId) {
    const p = (app.data.products || []).find((x) => x.id === prodId);
    if (!p) return;
    const ex = this.orderBuilder.items.find((i) => i.productId === prodId);
    if (ex) ex.qty += 1;
    else this.orderBuilder.items.push({ productId: p.id, name: p.name, image: p.image, variant: '', price: Number(p.price), qty: 1 });
    this.render(this.orderBuilder.isCustom ? 'add-custom-order' : 'add-order');
  },

  async submitOrderBuilder(e) {
    e.preventDefault();
    if (!this.orderBuilder.items.length) return showToast('Please select at least 1 product.', 'warning');
    const f = e.target;
    const res = await api.post('admin/orders', {
      customerName: f.customerName.value.trim(),
      phone: f.phone.value.trim(),
      deliveryArea: f.deliveryArea.value,
      deliveryFee: this.orderBuilder.deliveryFee,
      address: f.address.value.trim(),
      paymentMethod: f.paymentMethod.value,
      paymentStatus: f.paymentStatus.value,
      discount: Number(f.discount.value || 0),
      items: this.orderBuilder.items,
      isCustomOrder: this.orderBuilder.isCustom
    });
    if (res && res.ok) {
      showToast(`Order ${res.order.id} created!`);
      this.orderBuilder = { search: '', items: [], discount: 0, deliveryFee: 90, isCustom: false };
      await this.render('orders', true);
    } else showToast((res && res.error) || 'Failed to create order', 'danger');
  },

  // ==================== 12. INCOMPLETE ORDERS (1-CLICK CONVERT) ====================
  tabIncompleteOrders() {
    const all = this.overview.incompleteOrders || [];
    const f = this.filters.incomplete;
    const pills = [
      { id: 'all', label: 'All Incomplete', count: all.length },
      { id: 'phone', label: 'With Phone', count: all.filter((x) => x.phone).length },
      { id: 'items', label: 'With Products', count: all.filter((x) => Array.isArray(x.items) && x.items.length > 0).length }
    ];
    let list = f.pill === 'phone' ? all.filter((x) => x.phone) : f.pill === 'items' ? all.filter((x) => Array.isArray(x.items) && x.items.length > 0) : all;
    if (f.search) list = list.filter((x) => (String(x.customerName || '') + ' ' + String(x.phone || '') + ' ' + String(x.email || '') + ' ' + String(x.address || '')).toLowerCase().includes(f.search.toLowerCase()));

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-hourglass-split text-warning me-2"></i>Incomplete Orders (${list.length})</h5>
        <input class="form-control form-control-sm" style="width:220px;" placeholder="Search name/phone/email..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('incomplete', this.value, 'incomplete-orders')" />
      </div>
      ${this.renderFilterPills('incomplete', pills, 'incomplete-orders')}
      <div class="table-responsive border rounded-4 bg-white">
        <table class="table table-hover align-middle small mb-0">
          <thead class="table-light">
            <tr>
              <th>ID &amp; Time</th>
              <th>Customer Info</th>
              <th>Products</th>
              <th>Subtotal</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((inc) => {
              const items = Array.isArray(inc.items) ? inc.items : [];
              const calcSub = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0) || Number(inc.subtotal || 0);
              return `
                <tr>
                  <td class="text-nowrap"><strong>${escapeHtml(inc.id || '')}</strong><div class="text-muted" style="font-size:0.72rem;">${inc.updatedAt ? new Date(inc.updatedAt).toLocaleString() : '—'}</div></td>
                  <td>
                    <div class="fw-bold">${escapeHtml(inc.customerName || 'Guest')}</div>
                    <div class="text-primary fw-semibold">${escapeHtml(inc.phone || 'No Phone')}</div>
                    ${inc.email ? `<div class="text-muted" style="font-size:0.74rem;">${escapeHtml(inc.email)}</div>` : ''}
                    <div class="text-muted" style="font-size:0.74rem;">${escapeHtml(inc.address || 'No Address')} ${inc.deliveryArea ? '• ' + escapeHtml(inc.deliveryArea) : ''}</div>
                  </td>
                  <td>
                    ${items.length ? items.map((it) => `
                      <div class="d-flex align-items-center gap-2 mb-1">
                        ${it.image ? `<img src="${escapeHtml(it.image)}" alt="" style="width:32px;height:32px;object-fit:cover;border-radius:6px;border:1px solid #e2e8f0;" />` : ''}
                        <div>
                          <div class="fw-semibold">${escapeHtml(it.name || 'Product')} × ${Number(it.qty || 1)}</div>
                          <div class="text-muted" style="font-size:0.72rem;">৳${Number(it.price || 0).toLocaleString()}${it.variant ? ' • ' + escapeHtml(it.variant) : ''}</div>
                        </div>
                      </div>`).join('') : '<span class="text-muted">—</span>'}
                  </td>
                  <td class="fw-bold text-success text-nowrap">৳${calcSub.toLocaleString()}</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm nw-btn-green me-1" onclick="adminPanel.convertIncomplete('${inc.id}')"><i class="bi bi-check2-circle me-1"></i>Convert</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteColDirect('incompleteOrders', '${inc.id}', 'incomplete-orders')"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>`;
            }).join('') || '<tr><td colspan="5" class="text-muted text-center py-4">No incomplete orders found.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  async convertIncomplete(id) {
    const res = await api.post('admin/incompleteOrders/convert', { id });
    if (res && res.ok) {
      showToast(`Converted to Order ${res.order.id}!`);
      this.render('orders');
    } else showToast((res && res.error) || 'Failed to convert', 'danger');
  },

  // ==================== 13. CUSTOM ORDERS LIST ====================
  tabCustomOrders() {
    const all = this.overview.customOrders || [];
    const f = this.filters.customOrders;
    const pills = [
      { id: 'all', label: 'All', count: all.length },
      { id: 'Pending', label: 'Pending', count: all.filter((x) => x.status === 'Pending').length },
      { id: 'Quoted', label: 'Quoted', count: all.filter((x) => x.status === 'Quoted').length },
      { id: 'Completed', label: 'Completed', count: all.filter((x) => x.status === 'Completed').length }
    ];
    let list = f.pill === 'all' ? all : all.filter((x) => x.status === f.pill);
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-stars text-success me-2"></i>Custom Orders (${list.length})</h5>
        <button class="btn nw-btn-orange btn-sm" onclick="adminPanel.orderBuilder={search:'',items:[],discount:0,deliveryFee:90,isCustom:true}; adminPanel.render('add-custom-order')">+ Create Custom Order</button>
      </div>
      ${this.renderFilterPills('customOrders', pills, 'custom-orders')}
      <div class="table-responsive border rounded-4 bg-white">
        <table class="table table-hover align-middle small mb-0">
          <thead class="table-light">
            <tr>
              <th>ID &amp; Date</th>
              <th>Customer Info</th>
              <th>Product Info &amp; Details</th>
              <th>Status</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((c) => `
              <tr>
                <td class="text-nowrap"><strong>${escapeHtml(c.id)}</strong><div class="text-muted" style="font-size:0.72rem;">${c.createdAt ? new Date(c.createdAt).toLocaleString() : '—'}</div></td>
                <td>
                  <div class="fw-bold">${escapeHtml(c.customerName || '—')}</div>
                  <div class="text-primary fw-semibold">${escapeHtml(c.phone || '—')}</div>
                  ${c.email ? `<div class="text-muted" style="font-size:0.74rem;">${escapeHtml(c.email)}</div>` : ''}
                  ${c.address ? `<div class="text-muted" style="font-size:0.74rem;">${escapeHtml(c.address)}</div>` : ''}
                </td>
                <td>
                  ${c.productName ? `<div class="fw-semibold text-dark">${escapeHtml(c.productName)} ${c.quantity ? `(×${Number(c.quantity)})` : ''} ${c.price ? `• ৳${Number(c.price).toLocaleString()}` : ''}</div>` : ''}
                  ${c.productLink ? `<div><a href="${escapeHtml(c.productLink)}" target="_blank" rel="noopener" class="small text-decoration-none"><i class="bi bi-link-45deg"></i>Product Link</a></div>` : ''}
                  <div class="text-muted mt-1">${escapeHtml(c.details || '—')}</div>
                </td>
                <td>
                  <select class="form-select form-select-sm w-auto" onchange="api.put('admin/customOrders',{id:'${c.id}',status:this.value}).then(()=>{showToast('Status updated'); adminPanel.render('custom-orders');})">
                    ${['Pending', 'Quoted', 'Completed'].map((s) => `<option value="${s}" ${c.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </td>
                <td class="text-end">
                  <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteColDirect('customOrders', '${c.id}', 'custom-orders')"><i class="bi bi-trash"></i></button>
                </td>
              </tr>`).join('') || '<tr><td colspan="5" class="text-muted text-center py-4">No custom orders yet.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  // ==================== 14. CUSTOMERS LIST (TABULAR WITH FRAUD CHECK %) ====================
  tabCustomers() {
    const all = this.overview.customers || [];
    const f = this.filters.customers;
    const isBlocked = (c) => c.status === 'Blocked' || c.active === false;
    const editItem = this.editingIds.customers ? all.find((x) => x.id === this.editingIds.customers) : null;
    const pills = [
      { id: 'all', label: 'All Customers', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((c) => !isBlocked(c)).length },
      { id: 'blocked', label: 'Blocked', count: all.filter((c) => isBlocked(c)).length }
    ];
    let list = f.pill === 'all' ? all : f.pill === 'blocked' ? all.filter((c) => isBlocked(c)) : all.filter((c) => !isBlocked(c));
    if (f.search) list = list.filter((c) => (c.id + ' ' + c.name + ' ' + c.phone + ' ' + c.email).toLowerCase().includes(f.search.toLowerCase()));

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0"><i class="bi bi-people text-success me-2"></i>Customers List (${list.length})</h5>
          <small class="text-muted">Edit customer profiles, block/unblock access, or remove accounts</small>
        </div>
        <input class="form-control form-control-sm" style="width:220px;" placeholder="Search ID, Name, Phone..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('customers', this.value, 'customers')" />
      </div>
      ${this.renderFilterPills('customers', pills, 'customers')}

      ${editItem ? `
        <form class="p-3 bg-light rounded-4 border border-primary mb-4 nw-admin-reveal" onsubmit="adminPanel.saveCustomerEdit(event)">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h6 class="fw-bold text-primary mb-0"><i class="bi bi-pencil-square me-1"></i>Edit Customer: ${escapeHtml(editItem.name)}</h6>
            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="adminPanel.editingIds.customers=null; adminPanel.render('customers')">Cancel</button>
          </div>
          <div class="row g-2">
            <div class="col-md-3"><label class="form-label small fw-bold">Full Name *</label><input required name="name" class="form-control form-control-sm" value="${escapeHtml(editItem.name || '')}" /></div>
            <div class="col-md-3"><label class="form-label small fw-bold">Phone</label><input name="phone" class="form-control form-control-sm" value="${escapeHtml(editItem.phone || '')}" /></div>
            <div class="col-md-3"><label class="form-label small fw-bold">Email *</label><input required type="email" name="email" class="form-control form-control-sm" value="${escapeHtml(editItem.email || '')}" /></div>
            <div class="col-md-3">
              <label class="form-label small fw-bold">Account Status</label>
              <select name="status" class="form-select form-select-sm">
                <option value="Active" ${!isBlocked(editItem) ? 'selected' : ''}>Active</option>
                <option value="Blocked" ${isBlocked(editItem) ? 'selected' : ''}>Blocked</option>
              </select>
            </div>
            <div class="col-md-9"><label class="form-label small fw-bold">Address</label><input name="address" class="form-control form-control-sm" value="${escapeHtml(editItem.address || '')}" /></div>
            <div class="col-md-3 d-flex align-items-end"><button class="btn nw-btn-green btn-sm w-100">Save Changes</button></div>
          </div>
        </form>` : ''}

      <div class="table-responsive border rounded-4 bg-white">
        <table class="table table-hover align-middle small mb-0">
          <thead class="table-light">
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Orders</th>
              <th>Fraud Check</th>
              <th>Status</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((c) => {
              const blocked = isBlocked(c);
              const custOrders = (this.overview.orders || []).filter((o) =>
                (c.phone && o.phone && String(o.phone).replace(/\D/g,'') === String(c.phone).replace(/\D/g,'')) ||
                (c.email && o.email && String(o.email).toLowerCase() === String(c.email).toLowerCase())
              );
              const bad = custOrders.filter((o) => ['cancelled', 'returned'].includes(String(o.status || '').toLowerCase())).length;
              const pct = custOrders.length ? Math.round((bad / custOrders.length) * 100) : 0;
              const fCls = pct >= 50 ? 'bg-danger' : pct >= 25 ? 'bg-warning text-dark' : 'bg-success';
              return `
                <tr>
                  <td>
                    <div class="fw-bold">${escapeHtml(c.name || '—')}</div>
                    <small class="text-muted">${escapeHtml(c.id || '')}</small>
                  </td>
                  <td class="text-nowrap">${escapeHtml(c.phone || '—')}</td>
                  <td>${escapeHtml(c.email || '—')}</td>
                  <td style="max-width:200px;">${escapeHtml(c.address || '—')}</td>
                  <td class="fw-bold">${custOrders.length}</td>
                  <td><span class="badge ${fCls}">${pct}% Risk</span></td>
                  <td><span class="badge ${blocked ? 'bg-danger' : 'bg-success'}">${blocked ? 'Blocked' : 'Active'}</span></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-primary py-0 me-1" onclick="adminPanel.editingIds.customers='${c.id}'; adminPanel.render('customers')"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm ${blocked ? 'btn-outline-success' : 'btn-outline-warning'} py-0 me-1" onclick="api.put('admin/customers',{id:'${c.id}',status:'${blocked ? 'Active' : 'Blocked'}'}).then(()=>{showToast('Updated customer status'); adminPanel.render('customers', true);})">${blocked ? 'Unblock' : 'Block'}</button>
                    <button class="btn btn-sm btn-outline-danger py-0" onclick="adminPanel.deleteColDirect('customers','${c.id}','customers')"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>`;
            }).join('') || '<tr><td colspan="8" class="text-muted text-center py-4">No customers found.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  async saveCustomerEdit(e) {
    e.preventDefault();
    const f = e.target;
    const status = f.status.value;
    const res = await api.put('admin/customers', {
      id: this.editingIds.customers,
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      email: f.email.value.trim(),
      address: f.address.value.trim(),
      status,
      active: status !== 'Blocked'
    });
    if (res && res.ok) {
      this.editingIds.customers = null;
      showToast('Customer updated!');
      this.render('customers');
    }
  },

  async toggleBlockCustomer(id, shouldBlock) {
    if (!confirm(shouldBlock ? 'Block this customer account?' : 'Unblock this customer account?')) return;
    const status = shouldBlock ? 'Blocked' : 'Active';
    const res = await api.put('admin/customers', { id, status, active: !shouldBlock });
    if (res && res.ok) {
      showToast(shouldBlock ? 'Customer blocked!' : 'Customer unblocked!');
      this.render('customers');
    }
  },

  // ==================== 15. REPORT CENTER (LIST FORMAT, 60/PAGE, ISOLATED PRINT) ====================
  printReportOnly() {
    document.body.classList.add('printing-report');
    const cleanup = () => document.body.classList.remove('printing-report');
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(() => { window.print(); }, 100);
  },

  tabReports() {
    const all = this.overview.orders || [];
    const now = Date.now();
    const p = this.reportState.period;
    const rq = String(this.reportState.search || '').trim().toLowerCase();
    const rStatus = String(this.reportState.status || 'all').toLowerCase();
    let filtered = all;
    if (p === 'daily') filtered = all.filter((o) => now - new Date(o.createdAt).getTime() <= 86400000);
    else if (p === 'weekly') filtered = all.filter((o) => now - new Date(o.createdAt).getTime() <= 86400000 * 7);
    else if (p === 'monthly') filtered = all.filter((o) => now - new Date(o.createdAt).getTime() <= 86400000 * 30);
    const periodRows = [...filtered];
    if (rStatus !== 'all') filtered = filtered.filter((o) => String(o.status || '').toLowerCase() === rStatus);
    if (rq) filtered = filtered.filter((o) => (String(o.id || '') + ' ' + String(o.customerName || '') + ' ' + String(o.phone || '')).toLowerCase().includes(rq));

    const perPage = 60;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const curPage = Math.min(Math.max(1, this.reportState.page), totalPages);
    const paged = filtered.slice((curPage - 1) * perPage, curPage * perPage);
    const sumTotal = filtered.reduce((s, o) => s + Number(o.total || 0), 0);

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
        <h5 class="fw-bold mb-0"><i class="bi bi-file-earmark-bar-graph text-success me-2"></i>Report Center (${filtered.length} Rows)</h5>
        <div class="d-flex gap-2">
          <select class="form-select form-select-sm w-auto" onchange="adminPanel.reportState.period=this.value; adminPanel.reportState.page=1; adminPanel.render('reports')">
            <option value="all" ${p === 'all' ? 'selected' : ''}>All Time</option>
            <option value="daily" ${p === 'daily' ? 'selected' : ''}>Daily (24h)</option>
            <option value="weekly" ${p === 'weekly' ? 'selected' : ''}>Weekly (7d)</option>
            <option value="monthly" ${p === 'monthly' ? 'selected' : ''}>Monthly (30d)</option>
          </select>
          <input class="form-control form-control-sm" style="width:180px;" placeholder="Search ID / Name / Phone..." value="${escapeHtml(this.reportState.search || '')}" oninput="adminPanel.reportState.search=this.value; adminPanel.reportState.page=1; adminPanel.render('reports')" />
          <button class="btn nw-btn-orange btn-sm" onclick="adminPanel.printReportOnly()"><i class="bi bi-printer me-1"></i>Print Report List</button>
        </div>
      </div>
      <div class="d-flex flex-wrap gap-2 mb-3 no-print">
        ${[
          { id: 'all', label: 'All', count: periodRows.length },
          { id: 'pending', label: 'Pending', count: periodRows.filter((o) => String(o.status||'').toLowerCase()==='pending').length },
          { id: 'confirmed', label: 'Confirmed', count: periodRows.filter((o) => String(o.status||'').toLowerCase()==='confirmed').length },
          { id: 'delivered', label: 'Delivered', count: periodRows.filter((o) => String(o.status||'').toLowerCase()==='delivered').length },
          { id: 'cancelled', label: 'Cancelled', count: periodRows.filter((o) => String(o.status||'').toLowerCase()==='cancelled').length }
        ].map((cp) => `<button type="button" class="nw-counter-pill ${rStatus === cp.id ? 'active' : ''}" onclick="adminPanel.reportState.status='${cp.id}'; adminPanel.reportState.page=1; adminPanel.render('reports')">${cp.label}<span class="nw-digit-count">${cp.count}</span></button>`).join('')}
      </div>

      <div id="admin-report-print-area" class="border rounded-4 p-3 bg-white">
        <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
          <div>
            <h6 class="fw-bold mb-0">NAWADIR BD — Sales &amp; Order Report (${p.toUpperCase()})</h6>
            <small class="text-muted">Generated: ${new Date().toLocaleString()}</small>
          </div>
          <div class="text-end"><strong>Total Revenue: ৳${sumTotal.toLocaleString()}</strong></div>
        </div>
        <div class="table-responsive">
          <table class="table table-sm table-bordered small mb-2">
            <thead class="table-light"><tr><th>#</th><th>Order ID</th><th>Date</th><th>Customer</th><th>Phone</th><th>Payment</th><th>Status</th><th class="text-end">Total</th></tr></thead>
            <tbody>
              ${paged.map((o, i) => `
                <tr>
                  <td>${(curPage - 1) * perPage + i + 1}</td>
                  <td>${escapeHtml(o.id)}</td>
                  <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>${escapeHtml(o.customerName)}</td>
                  <td>${escapeHtml(o.phone)}</td>
                  <td>${escapeHtml(o.paymentMethod)} (${escapeHtml(o.paymentStatus)})</td>
                  <td>${escapeHtml(o.status)}</td>
                  <td class="text-end fw-bold">৳${Number(o.total || 0).toLocaleString()}</td>
                </tr>`).join('') || '<tr><td colspan="8" class="text-center text-muted py-3">No records in this period.</td></tr>'}
            </tbody>
          </table>
        </div>
        ${totalPages > 1 ? `
          <div class="d-flex justify-content-center gap-1 mt-2 no-print">
            ${Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => `
              <button class="btn btn-xs ${pg === curPage ? 'btn-success' : 'btn-outline-secondary'}" onclick="adminPanel.reportState.page=${pg}; adminPanel.render('reports')">${pg}</button>`).join('')}
          </div>` : ''}
      </div>`;
  },

  // ==================== 16. ADMIN & WORKERS ====================
  tabTeam(col) {
    const all = (col === 'admins' ? this.overview.admins : this.overview.workers) || [];
    const editItem = this.editingIds[col] ? all.find((x) => x.id === this.editingIds[col]) : null;
    const pills = [
      { id: 'all', label: 'All', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length }
    ];
    const list = this.filters.team.pill === 'active' ? all.filter((x) => x.active !== false) : all;

    return `
      <h5 class="fw-bold mb-3"><i class="bi bi-person-badge text-success me-2"></i>${col === 'admins' ? 'Admin' : 'Workers'} Management</h5>
      ${this.renderFilterPills('team', pills, col)}
      <form class="p-3 bg-light rounded-4 border mb-4" onsubmit="adminPanel.saveTeamMember(event, '${col}')">
        <div class="row g-2">
          <div class="col-md-4"><label class="form-label small fw-bold">Name *</label><input required name="name" class="form-control form-control-sm" value="${escapeHtml(editItem?.name || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Photo URL</label><input name="photo" class="form-control form-control-sm" value="${escapeHtml(editItem?.photo || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Phone *</label><input required name="phone" class="form-control form-control-sm" value="${escapeHtml(editItem?.phone || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Email *</label><input required type="email" name="email" class="form-control form-control-sm" value="${escapeHtml(editItem?.email || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Designation (পদবী)</label><input name="designation" class="form-control form-control-sm" value="${escapeHtml(editItem?.designation || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Role</label><select name="role" class="form-select form-select-sm">${['Super Admin', 'Manager', 'Moderator', 'Support', 'Delivery Worker'].map((r) => `<option value="${r}" ${editItem?.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
          <div class="col-md-6"><label class="form-label small fw-bold">Address</label><input name="address" class="form-control form-control-sm" value="${escapeHtml(editItem?.address || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Password</label><input type="password" name="password" class="form-control form-control-sm" placeholder="Set password" /></div>
          <div class="col-md-2 d-flex align-items-end"><button class="btn nw-btn-green btn-sm w-100">${editItem ? 'Update' : 'Add Member'}</button></div>
        </div>
      </form>
      <div class="d-grid gap-2">
        ${list.map((m) => `
          <div class="p-3 border rounded-4 bg-white d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-3">
              <img src="${m.photo || '/assets/img/logo.jpg'}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:1px solid #cbd5e1;" />
              <div class="small">
                <div class="fw-bold">${escapeHtml(m.name)} <span class="badge bg-success-subtle text-success">${escapeHtml(m.role || '')}</span></div>
                <div class="text-muted">${escapeHtml(m.designation || '')} • ${escapeHtml(m.phone || '')} • ${escapeHtml(m.email || '')}</div>
              </div>
            </div>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-primary" onclick="adminPanel.editingIds['${col}']='${m.id}'; adminPanel.render('${col}')"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteCol('${col}', '${m.id}', '${col}')"><i class="bi bi-trash"></i></button>
            </div>
          </div>`).join('')}
      </div>`;
  },

  async saveTeamMember(e, col) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds[col] || undefined, name: f.name.value, photo: f.photo.value, phone: f.phone.value, email: f.email.value, designation: f.designation.value, role: f.role.value, address: f.address.value, active: true };
    if (f.password.value) payload.password = f.password.value;
    const res = this.editingIds[col] ? await api.put(`admin/${col}`, payload) : await api.post(`admin/${col}`, payload);
    if (res && res.ok) { this.editingIds[col] = null; this.render(col); showToast('Member saved!'); }
  },

  tabWorkHistory() {
    const logs = this.overview.logs || [];
    return `
      <h5 class="fw-bold mb-3"><i class="bi bi-clock-history text-success me-2"></i>Work History</h5>
      <div class="d-grid gap-2">${logs.slice(0, 40).map((l) => `<div class="p-2 border rounded-3 small bg-white"><strong>${escapeHtml(l.actor)}</strong>: ${escapeHtml(l.action)} <span class="text-muted float-end">${new Date(l.time).toLocaleString()}</span></div>`).join('')}</div>`;
  },

  // ==================== 17. SITE SETTINGS, 18. PAYMENT, 19. DELIVERY, COUPONS, REVIEWS, PROFILE, LOGS ====================
  tabSiteSettings() {
    const s = app.data.siteSettings || {};
    const sl = s.socialLinks || {};
    return `
      <h5 class="fw-bold mb-3"><i class="bi bi-globe text-success me-2"></i>Site Settings &amp; Social Media Links</h5>
      <form class="row g-3" onsubmit="adminPanel.saveSettings(event)">
        <div class="col-md-6"><label class="form-label small fw-bold">Site Name</label><input name="name" class="form-control" value="${escapeHtml(s.name || s.siteName || 'NAWADIR BD')}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">Slogan</label><input name="slogan" class="form-control" value="${escapeHtml(s.slogan || '')}" /></div>
        <div class="col-md-4"><label class="form-label small fw-bold">WhatsApp Number 1</label><input name="whatsapp1" class="form-control" value="${escapeHtml(s.whatsapp1 || s.whatsapp || '')}" /></div>
        <div class="col-md-4"><label class="form-label small fw-bold">WhatsApp Number 2</label><input name="whatsapp2" class="form-control" value="${escapeHtml(s.whatsapp2 || '')}" /></div>
        <div class="col-md-4"><label class="form-label small fw-bold">Support Email</label><input name="email" class="form-control" value="${escapeHtml(s.email || '')}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">Branch 1 Address</label><input name="branch1" class="form-control" value="${escapeHtml(s.branch1 || '')}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">Branch 2 Address</label><input name="branch2" class="form-control" value="${escapeHtml(s.branch2 || '')}" /></div>

        <div class="col-12 mt-4">
          <h6 class="fw-bold border-bottom pb-2 text-success"><i class="bi bi-share-fill me-2"></i>Social Media Links (Footer Icons)</h6>
        </div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-facebook text-primary me-1"></i>Facebook Page URL</label><input name="sl_facebookPage" class="form-control form-control-sm" value="${escapeHtml(sl.facebookPage || '')}" placeholder="https://facebook.com/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-people-fill text-primary me-1"></i>Facebook Group URL</label><input name="sl_facebookGroup" class="form-control form-control-sm" value="${escapeHtml(sl.facebookGroup || '')}" placeholder="https://facebook.com/groups/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-youtube text-danger me-1"></i>YouTube Channel URL</label><input name="sl_youtube" class="form-control form-control-sm" value="${escapeHtml(sl.youtube || '')}" placeholder="https://youtube.com/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-instagram text-danger me-1"></i>Instagram URL</label><input name="sl_instagram" class="form-control form-control-sm" value="${escapeHtml(sl.instagram || '')}" placeholder="https://instagram.com/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-tiktok me-1"></i>TikTok URL</label><input name="sl_tiktok" class="form-control form-control-sm" value="${escapeHtml(sl.tiktok || '')}" placeholder="https://tiktok.com/@..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-telegram text-info me-1"></i>Telegram URL</label><input name="sl_telegram" class="form-control form-control-sm" value="${escapeHtml(sl.telegram || '')}" placeholder="https://t.me/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-whatsapp text-success me-1"></i>WhatsApp Link / Number</label><input name="sl_whatsapp" class="form-control form-control-sm" value="${escapeHtml(sl.whatsapp || '')}" placeholder="https://wa.me/880..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-twitter-x me-1"></i>Twitter / X URL</label><input name="sl_twitter" class="form-control form-control-sm" value="${escapeHtml(sl.twitter || '')}" placeholder="https://x.com/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-messenger text-primary me-1"></i>Messenger URL</label><input name="sl_messenger" class="form-control form-control-sm" value="${escapeHtml(sl.messenger || '')}" placeholder="https://m.me/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-linkedin text-primary me-1"></i>LinkedIn URL</label><input name="sl_linkedin" class="form-control form-control-sm" value="${escapeHtml(sl.linkedin || '')}" placeholder="https://linkedin.com/..." /></div>
        <div class="col-md-4"><label class="form-label small fw-bold"><i class="bi bi-pinterest text-danger me-1"></i>Pinterest URL</label><input name="sl_pinterest" class="form-control form-control-sm" value="${escapeHtml(sl.pinterest || '')}" placeholder="https://pinterest.com/..." /></div>
        <div class="col-12 mt-3"><button class="btn nw-btn-orange px-4 fw-bold">Update Site Settings</button></div>
      </form>`;
  },

  async saveSettings(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      name: f.name.value.trim(),
      siteName: f.name.value.trim(),
      slogan: f.slogan.value.trim(),
      whatsapp1: f.whatsapp1.value.trim(),
      whatsapp2: f.whatsapp2.value.trim(),
      email: f.email.value.trim(),
      branch1: f.branch1.value.trim(),
      branch2: f.branch2.value.trim(),
      socialLinks: {
        facebookPage: f.sl_facebookPage.value.trim(),
        facebookGroup: f.sl_facebookGroup.value.trim(),
        youtube: f.sl_youtube.value.trim(),
        instagram: f.sl_instagram.value.trim(),
        tiktok: f.sl_tiktok.value.trim(),
        telegram: f.sl_telegram.value.trim(),
        whatsapp: f.sl_whatsapp.value.trim(),
        twitter: f.sl_twitter.value.trim(),
        messenger: f.sl_messenger.value.trim(),
        linkedin: f.sl_linkedin.value.trim(),
        pinterest: f.sl_pinterest.value.trim()
      }
    };
    const res = await api.put('admin/settings', payload);
    if (res && res.ok) { await app.refreshBootstrap(); showToast('Site settings & social links updated!'); }
    else showToast((res && res.error) || 'Failed to update settings', 'danger');
  },

  tabPaymentSettings() {
    const all = app.data.paymentMethods || [];
    const f = this.filters.payments;
    const editItem = this.editingIds.paymentMethods ? all.find((x) => x.id === this.editingIds.paymentMethods) : null;
    const pills = [
      { id: 'all', label: 'All', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length }
    ];
    const list = f.pill === 'active' ? all.filter((x) => x.active !== false) : all;

    return `
      <h5 class="fw-bold mb-3"><i class="bi bi-credit-card text-success me-2"></i>Payment Methods</h5>
      ${this.renderFilterPills('payments', pills, 'payment-settings')}
      <form class="p-3 bg-light rounded-4 border mb-4" onsubmit="adminPanel.savePaymentMethod(event)">
        <div class="row g-2">
          <div class="col-md-3"><input required name="name" class="form-control form-control-sm" placeholder="Method Name (e.g. bKash)" value="${escapeHtml(editItem?.name || '')}" /></div>
          <div class="col-md-2"><select name="type" class="form-select form-select-sm"><option value="mobile" ${editItem?.type === 'mobile' ? 'selected' : ''}>Mobile</option><option value="bank" ${editItem?.type === 'bank' ? 'selected' : ''}>Bank</option><option value="cod" ${editItem?.type === 'cod' ? 'selected' : ''}>COD</option></select></div>
          <div class="col-md-5"><input required name="details" class="form-control form-control-sm" placeholder="Account details / numbers..." value="${escapeHtml(editItem?.details || '')}" /></div>
          <div class="col-md-2"><button class="btn nw-btn-green btn-sm w-100">${editItem ? 'Update' : 'Add'}</button></div>
        </div>
      </form>
      <div class="d-grid gap-2">
        ${list.map((m) => `
          <div class="p-3 border rounded-4 bg-white d-flex justify-content-between align-items-center">
            <div class="small"><strong>${escapeHtml(m.name)}</strong> <span class="badge bg-secondary">${escapeHtml(m.type)}</span><div class="text-muted">${escapeHtml(m.details)}</div></div>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-primary" onclick="adminPanel.editingIds.paymentMethods='${m.id}'; adminPanel.render('payment-settings')"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteCol('paymentMethods', '${m.id}', 'payment-settings')"><i class="bi bi-trash"></i></button>
            </div>
          </div>`).join('')}
      </div>`;
  },

  async savePaymentMethod(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.paymentMethods || undefined, name: f.name.value, type: f.type.value, details: f.details.value, active: true };
    const res = this.editingIds.paymentMethods ? await api.put('admin/paymentMethods', payload) : await api.post('admin/paymentMethods', payload);
    if (res && res.ok) { this.editingIds.paymentMethods = null; await app.refreshBootstrap(); this.render('payment-settings'); showToast('Payment method saved!'); }
  },

  tabDeliverySettings() {
    const all = app.data.deliveryAreas || [];
    const f = this.filters.delivery;
    const editItem = this.editingIds.deliveryAreas ? all.find((x) => x.id === this.editingIds.deliveryAreas) : null;
    const pills = [
      { id: 'all', label: 'All Areas', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length }
    ];
    const list = f.pill === 'active' ? all.filter((x) => x.active !== false) : all;

    return `
      <h5 class="fw-bold mb-3"><i class="bi bi-truck text-success me-2"></i>Delivery Area &amp; Fee Management</h5>
      ${this.renderFilterPills('delivery', pills, 'delivery-settings')}
      <form class="p-3 bg-light rounded-4 border mb-4" onsubmit="adminPanel.saveDeliveryArea(event)">
        <div class="row g-2">
          <div class="col-md-4"><input required name="name" class="form-control form-control-sm" placeholder="Area Name (e.g. In Dhaka)" value="${escapeHtml(editItem?.name || '')}" /></div>
          <div class="col-md-3"><input required type="number" name="fee" class="form-control form-control-sm" placeholder="Fee ৳" value="${editItem?.fee || ''}" /></div>
          <div class="col-md-3"><input name="eta" class="form-control form-control-sm" placeholder="ETA (e.g. 24-48h)" value="${escapeHtml(editItem?.eta || '')}" /></div>
          <div class="col-md-2"><button class="btn nw-btn-green btn-sm w-100">${editItem ? 'Update' : 'Add Area'}</button></div>
        </div>
      </form>
      <div class="d-grid gap-2">
        ${list.map((d) => `
          <div class="p-3 border rounded-4 bg-white d-flex justify-content-between align-items-center">
            <div class="small"><strong>${escapeHtml(d.name)}</strong> — <span class="text-success fw-bold">৳${d.fee}</span> <span class="text-muted">(${escapeHtml(d.eta || '')})</span></div>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-primary" onclick="adminPanel.editingIds.deliveryAreas='${d.id}'; adminPanel.render('delivery-settings')"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" onclick="adminPanel.deleteCol('deliveryAreas', '${d.id}', 'delivery-settings')"><i class="bi bi-trash"></i></button>
            </div>
          </div>`).join('')}
      </div>`;
  },

  async saveDeliveryArea(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.deliveryAreas || undefined, name: f.name.value, fee: Number(f.fee.value), eta: f.eta.value, active: true };
    const res = this.editingIds.deliveryAreas ? await api.put('admin/deliveryAreas', payload) : await api.post('admin/deliveryAreas', payload);
    if (res && res.ok) { this.editingIds.deliveryAreas = null; await app.refreshBootstrap(); this.render('delivery-settings'); showToast('Delivery area saved!'); }
  },

  tabCoupons() {
    const all = app.data.vouchers || [];
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-ticket-perforated text-success me-2"></i>Offers &amp; Coupons (${all.length})</h5>
        <button type="button" class="btn nw-btn-orange btn-sm fw-bold px-3" onclick="adminPanel.openCouponModal(null)"><i class="bi bi-plus-circle me-1"></i>Add Offer / Coupon</button>
      </div>
      <div class="row g-3">
        ${all.map((v) => `
          <div class="col-6 col-md-4 col-lg-3">
            <div class="nw-compact-card h-100 d-flex flex-column">
              ${v.image ? `<img src="${escapeHtml(v.image)}" alt="" class="nw-compact-card-img" />` : `<div class="nw-compact-card-img d-flex flex-column align-items-center justify-content-center text-success bg-success-subtle"><div class="fw-bold fs-4">${v.type === 'percent' ? `${v.value}%` : `৳${v.value}`}</div><small class="fw-semibold">OFF</small></div>`}
              <div class="p-2 flex-grow-1 small">
                <div class="d-flex justify-content-between align-items-center">
                  <strong class="text-success">${escapeHtml(v.code)}</strong>
                  <span class="badge ${v.active !== false ? 'bg-success' : 'bg-secondary'}" style="font-size:0.62rem;">${v.active !== false ? 'Active' : 'Off'}</span>
                </div>
                <div class="text-muted text-truncate" style="font-size:0.74rem;">${escapeHtml(v.title || '')}</div>
              </div>
              <div class="p-2 border-top bg-light d-flex justify-content-end gap-1">
                <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.openCouponModal('${v.id}')"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('vouchers','${v.id}','coupon-settings')"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>`).join('') || '<div class="col-12 text-center text-muted py-4 border rounded-4 bg-white">No offers or coupons found.</div>'}
      </div>`;
  },

  openCouponModal(id) {
    this.editingIds.vouchers = id || null;
    const item = id ? (app.data.vouchers || []).find((x) => x.id === id) : null;
    const html = `
      <div class="modal fade" id="couponFormModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content border-0 rounded-4 overflow-hidden shadow-lg" onsubmit="adminPanel.saveCoupon(event)">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold">${item ? 'Edit Offer / Coupon' : 'Add Offer / Coupon'}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-6"><label class="form-label small fw-bold">Coupon Code *</label><input required name="code" class="form-control form-control-sm text-uppercase" value="${escapeHtml(item?.code || '')}" /></div>
                <div class="col-6"><label class="form-label small fw-bold">Title *</label><input required name="title" class="form-control form-control-sm" value="${escapeHtml(item?.title || '')}" /></div>
                <div class="col-4"><label class="form-label small fw-bold">Type</label><select name="type" class="form-select form-select-sm"><option value="percent" ${(!item || item.type === 'percent') ? 'selected' : ''}>Percent (%)</option><option value="fixed" ${item?.type === 'fixed' ? 'selected' : ''}>Fixed (৳)</option></select></div>
                <div class="col-4"><label class="form-label small fw-bold">Value *</label><input required type="number" name="value" class="form-control form-control-sm" value="${escapeHtml(item?.value ?? '')}" /></div>
                <div class="col-4"><label class="form-label small fw-bold">Min Order (৳)</label><input type="number" name="minOrder" class="form-control form-control-sm" value="${escapeHtml(item?.minOrder ?? 0)}" /></div>
                <div class="col-6"><label class="form-label small fw-bold">Image URL</label><input id="cp-img-url" name="image" class="form-control form-control-sm" value="${escapeHtml(item?.image || '')}" /></div>
                <div class="col-6"><label class="form-label small fw-bold">Upload Image</label><input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.readFileToInput(event, 'cp-img-url')" /></div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn nw-btn-green btn-sm fw-bold px-4">${item ? 'Update Offer' : 'Save Offer'}</button>
            </div>
          </form>
        </div>
      </div>`;
    const modalEl = this.ensureBodyModal('couponFormModal', html);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  },

  async saveCoupon(e) {
    e.preventDefault();
    const f = e.target;
    const payload = { id: this.editingIds.vouchers || undefined, code: f.code.value.trim().toUpperCase(), title: f.title.value.trim(), type: f.type.value, value: Number(f.value.value), minOrder: Number(f.minOrder.value || 0), image: f.image.value.trim(), expires: '2027-12-31', active: true };
    const res = this.editingIds.vouchers ? await api.put('admin/vouchers', payload) : await api.post('admin/vouchers', payload);
    if (res && res.ok) {
      this.editingIds.vouchers = null;
      const m = document.getElementById('couponFormModal'); if (m) bootstrap.Modal.getOrCreateInstance(m).hide();
      await app.refreshBootstrap(); this.render('coupon-settings'); showToast('Voucher saved!', 'success');
    } else showToast((res && res.error) || 'Failed to save voucher', 'danger');
  },

  tabReviews() {
    const all = this.overview.reviews || [];
    const f = this.filters.reviews || { search: '', pill: 'all' };
    const products = this.overview.products || app.data.products || [];
    const customers = this.overview.customers || [];
    const pendingCount = all.filter((r) => !r.approved).length;
    const approvedCount = all.filter((r) => r.approved).length;
    const pills = [
      { id: 'all', label: 'All Reviews', count: all.length },
      { id: 'pending', label: 'Pending / Hidden', count: pendingCount },
      { id: 'approved', label: 'Approved (Live)', count: approvedCount }
    ];
    let list = f.pill === 'pending' ? all.filter((r) => !r.approved) : f.pill === 'approved' ? all.filter((r) => r.approved) : all;
    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter((r) => ((r.author || r.user || '') + ' ' + (r.phone || '') + ' ' + (r.email || '') + ' ' + (r.productName || '') + ' ' + (r.comment || '')).toLowerCase().includes(q));
    }

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-chat-quote text-success me-2"></i>Customer Reviews (${list.length})</h5>
        <input class="form-control form-control-sm" style="width:220px;" placeholder="Search name, phone, product..." value="${escapeHtml(f.search)}" oninput="adminPanel.setFilterSearch('reviews', this.value, 'reviews')" />
      </div>
      ${this.renderFilterPills('reviews', pills, 'reviews')}

      <div class="table-responsive border rounded-4 bg-white">
        <table class="table table-hover align-middle small mb-0">
          <thead class="table-light">
            <tr>
              <th>Date<br/><span class="fw-normal text-muted">Review ID</span></th>
              <th>Name<br/><span class="fw-normal text-muted">Phone • Mail • Address</span></th>
              <th>Product image &amp; Name</th>
              <th>Review Text</th>
              <th>Status</th>
              <th class="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((r) => {
              const prod = products.find((p) => p.id === r.productId || p.name === r.productName);
              const cust = customers.find((c) => (r.email && c.email && c.email.toLowerCase() === r.email.toLowerCase()) || (r.phone && c.phone && c.phone === r.phone));
              const rName = r.author || r.user || r.name || (cust ? cust.name : 'Customer');
              const rPhone = r.phone || (cust ? cust.phone : '') || '—';
              const rEmail = r.email || (cust ? cust.email : '') || '—';
              const rAddr = r.address || (cust ? cust.address : '') || '—';
              const pImg = r.productImage || (prod ? prod.image : '');
              const pName = r.productName || (prod ? prod.name : (r.productId || '—'));
              const rDate = r.createdAt ? new Date(r.createdAt).toLocaleString() : '—';
              return `
                <tr>
                  <td class="text-nowrap">
                    <div>${escapeHtml(rDate)}</div>
                    <strong class="text-primary">${escapeHtml(r.id || '—')}</strong>
                  </td>
                  <td style="min-width:170px;">
                    <div class="fw-bold text-dark">${escapeHtml(rName)}</div>
                    <div class="text-primary" style="font-size:0.75rem;">${escapeHtml(rPhone)}</div>
                    <div class="text-muted" style="font-size:0.74rem;">${escapeHtml(rEmail)}</div>
                    <div class="text-muted" style="font-size:0.72rem;">${escapeHtml(rAddr)}</div>
                  </td>
                  <td style="min-width:165px;">
                    <div class="d-flex align-items-center gap-2">
                      ${pImg ? `<img src="${escapeHtml(pImg)}" alt="" style="width:42px;height:42px;object-fit:cover;border-radius:8px;border:1px solid #e2e8f0;flex-shrink:0;" />` : `<div style="width:42px;height:42px;border-radius:8px;background:#f1f5f9;" class="d-flex align-items-center justify-content-center text-muted flex-shrink-0"><i class="bi bi-image"></i></div>`}
                      <span class="fw-semibold">${escapeHtml(pName)}</span>
                    </div>
                  </td>
                  <td style="max-width:260px;">
                    <div class="text-warning mb-1" style="font-size:0.8rem;">${'★'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))))}</div>
                    <div>${escapeHtml(r.comment || r.text || '—')}</div>
                    ${r.reply ? `<div class="mt-1 p-1 px-2 rounded bg-success-subtle text-success" style="font-size:0.74rem;"><strong>Reply:</strong> ${escapeHtml(r.reply)}</div>` : ''}
                  </td>
                  <td>
                    <span class="badge ${r.approved ? 'bg-success' : 'bg-warning text-dark'}">${r.approved ? 'Approved' : 'Hidden'}</span>
                  </td>
                  <td class="text-center text-nowrap">
                    <div class="d-flex justify-content-center align-items-center gap-1 mb-1">
                      <button type="button" class="btn btn-xs ${r.approved ? 'btn-outline-warning' : 'btn-outline-success'}" onclick="adminPanel.setReviewApproval('${r.id}', ${r.approved ? 'false' : 'true'})" title="${r.approved ? 'Hide' : 'Approve'}">${r.approved ? 'Hide' : 'Approve'}</button>
                      <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteReview('${r.id}')" title="Delete"><i class="bi bi-trash"></i></button>
                    </div>
                    <div class="d-flex justify-content-center align-items-center gap-1">
                      <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.replyToReview('${r.id}','${escapeHtml(r.reply || '').replace(/'/g, '&#39;')}')" title="Reply">Reply</button>
                      <button type="button" class="btn btn-xs btn-outline-dark" onclick="adminPanel.blockReviewUser('${escapeHtml(rEmail).replace(/'/g, '&#39;')}','${escapeHtml(rPhone).replace(/'/g, '&#39;')}')" title="Block this user"><i class="bi bi-person-slash"></i></button>
                    </div>
                  </td>
                </tr>`;
            }).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No reviews found.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  async replyToReview(id, currentReply = '') {
    const reply = prompt('রিভিউয়ের উত্তর লিখুন:', currentReply || '');
    if (reply === null) return;
    const res = await api.put('admin/reviews', { id, reply: reply.trim(), repliedAt: new Date().toISOString() });
    if (res && res.ok) { showToast('রিভিউয়ের উত্তর সেভ হয়েছে!', 'success'); this.render('reviews', true); }
    else showToast('উত্তর সেভ করতে সমস্যা হয়েছে।', 'danger');
  },

  async blockReviewUser(email, phone) {
    const em = email && email !== '—' ? email : '';
    const ph = phone && phone !== '—' ? phone : '';
    if (!em && !ph) { showToast('ব্লক করার জন্য ইউজারের ইমেইল বা ফোন পাওয়া যায়নি।', 'danger'); return; }
    if (!confirm('এই ইউজারকে ব্লক করবেন?')) return;
    const res = await api.post('admin/support/block', { customerEmail: em, customerPhone: ph, block: true, reason: 'Blocked from Reviews' });
    if (res && res.ok) { showToast('ইউজার ব্লক করা হয়েছে!', 'success'); this.render('reviews', true); }
    else showToast('ইউজার ব্লক করা যায়নি।', 'danger');
  },

  async setReviewApproval(id, approved) {
    const res = await api.put('admin/reviews', { id, approved });
    if (res && res.ok) {
      await app.refreshBootstrap();
      showToast(approved ? 'Review approved & published to customer view!' : 'Review hidden from customer view.');
      this.render('reviews');
    }
  },

  async deleteReview(id) {
    if (!confirm('Delete this review?')) return;
    const res = await api.del(`admin/reviews?id=${encodeURIComponent(id)}`, { id });
    if (res && res.ok) {
      await app.refreshBootstrap();
      showToast('Review deleted!');
      this.render('reviews');
    }
  },

  tabProfile() {
    const adm = app.data.admin || {};
    return `
      <h5 class="fw-bold mb-3"><i class="bi bi-person-gear text-success me-2"></i>Admin Profile</h5>
      <div class="p-3 border rounded-4 bg-light small">
        <div><strong>Email:</strong> ${escapeHtml(adm.email || 'abdullahsaymon2@gmail.com')}</div>
        <div><strong>Role:</strong> ${escapeHtml(adm.role || 'Super Admin')}</div>
      </div>`;
  },


  filterOrdersLive(val) {
    this.filters.orders.search = val || '';
    const q = String(val || '').trim().toLowerCase();
    const rows = document.querySelectorAll('.nw-order-table tbody tr.nw-order-row');
    let visible = 0;
    rows.forEach((tr) => {
      const match = !q || tr.textContent.toLowerCase().includes(q);
      tr.style.display = match ? '' : 'none';
      if (match) visible++;
    });
    const hdr = document.querySelector('.nw-admin-panel-card h5');
    if (hdr && hdr.textContent.includes('Orders List')) {
      hdr.innerHTML = `<i class="bi bi-bag-check text-success me-2"></i>Orders List (${visible})`;
    }
  },

  tabExpenses() {
    const list = this.overview.expenses || [];
    const total = list.reduce((s, x) => s + Number(x.amount || 0), 0);
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0"><i class="bi bi-wallet2 text-danger me-2"></i>Expense Management</h5>
          <small class="text-muted">Total Expense: <strong class="text-danger">৳${total.toLocaleString()}</strong></small>
        </div>
        <button class="btn btn-outline-secondary btn-sm" onclick="adminPanel.render('dashboard')">← Back to Dashboard</button>
      </div>
      <form class="p-3 bg-light rounded-4 border mb-4 row g-2" onsubmit="adminPanel.saveExpense(event)">
        <div class="col-md-4"><input required name="title" class="form-control form-control-sm" placeholder="Expense Title (e.g. Packaging, Ads)" /></div>
        <div class="col-md-3"><input required name="category" class="form-control form-control-sm" placeholder="Category (e.g. Marketing)" /></div>
        <div class="col-md-3"><input required type="number" step="0.01" min="0" name="amount" class="form-control form-control-sm" placeholder="Amount (৳)" /></div>
        <div class="col-md-2"><button class="btn nw-btn-orange btn-sm w-100">+ Add</button></div>
        <div class="col-12"><input name="note" class="form-control form-control-sm" placeholder="Optional note..." /></div>
      </form>
      <div class="table-responsive">
        <table class="table table-hover small align-middle">
          <thead class="table-light"><tr><th>Title</th><th>Category</th><th>Amount</th><th>Note</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map((ex) => `
              <tr>
                <td class="fw-bold">${escapeHtml(ex.title || '')}</td>
                <td><span class="badge bg-light text-dark border">${escapeHtml(ex.category || 'General')}</span></td>
                <td class="fw-bold text-danger">৳${Number(ex.amount || 0).toLocaleString()}</td>
                <td class="text-muted">${escapeHtml(ex.note || '—')}</td>
                <td>${ex.createdAt ? new Date(ex.createdAt).toLocaleDateString() : '—'}</td>
                <td><button class="btn btn-sm btn-outline-danger py-0" onclick="adminPanel.deleteExpense('${ex.id}')"><i class="bi bi-trash"></i></button></td>
              </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No expenses recorded yet.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  async saveExpense(e) {
    e.preventDefault();
    const f = e.target;
    const res = await api.post('admin/expenses', {
      title: f.title.value.trim(),
      category: f.category.value.trim(),
      amount: Number(f.amount.value || 0),
      note: f.note.value.trim(),
      createdAt: new Date().toISOString()
    });
    if (res && res.ok) { showToast('Expense added!'); this.render('expenses', true); }
    else showToast((res && res.error) || 'Failed to add expense', 'danger');
  },

  async deleteExpense(id) {
    if (!confirm('Delete this expense entry?')) return;
    const res = await api.del('admin/expenses?id=' + encodeURIComponent(id), { id });
    if (res && res.ok) { showToast('Expense deleted'); this.render('expenses', true); }
  },

  tabBlocking(mode = 'number') {
    const colMap = {
      number: { key: 'blockedNumbers', title: 'Number Block List', icon: 'bi-telephone-x', placeholder: '01XXXXXXXXX', field: 'phone', label: 'Phone Number', tab: 'number-block' },
      ip: { key: 'blockedIps', title: 'IP Block List', icon: 'bi-router', placeholder: '192.168.1.1', field: 'ip', label: 'IP Address', tab: 'ip-block' },
      old: { key: 'oldBlocks', title: 'Old Block List (Archive)', icon: 'bi-archive', placeholder: 'Phone or IP', field: 'value', label: 'Blocked Entry', tab: 'old-block-list' }
    };
    const cfg = colMap[mode] || colMap.number;
    const rawList = this.overview[cfg.key] || [];
    this.blockFilter = this.blockFilter || { search: '', pill: 'all' };
    const bf = this.blockFilter;
    const list = rawList.filter((b) => {
      if (bf.pill === 'active' && b.active === false) return false;
      if (bf.pill === 'inactive' && b.active !== false) return false;
      if (bf.search) {
        const hay = String(b[cfg.field] || b.phone || b.ip || b.value || '') + ' ' + String(b.reason || '');
        if (!hay.toLowerCase().includes(bf.search.toLowerCase())) return false;
      }
      return true;
    });
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi ${cfg.icon} text-danger me-2"></i>${cfg.title} (${list.length})</h5>
        <input class="form-control form-control-sm" style="width:220px;" placeholder="Search ${cfg.label} or reason..." value="${escapeHtml(bf.search)}" oninput="adminPanel.blockFilter.search=this.value; adminPanel.render('${cfg.tab}')" />
      </div>
      <div class="d-flex flex-wrap gap-2 mb-3">
        ${[
          { id: 'all', label: 'All', count: rawList.length },
          { id: 'active', label: 'Blocked', count: rawList.filter((x) => x.active !== false).length },
          { id: 'inactive', label: 'Inactive', count: rawList.filter((x) => x.active === false).length }
        ].map((p) => `<button type="button" class="nw-counter-pill ${bf.pill === p.id ? 'active' : ''}" onclick="adminPanel.blockFilter.pill='${p.id}'; adminPanel.render('${cfg.tab}')">${p.label}<span class="nw-digit-count">${p.count}</span></button>`).join('')}
      </div>
      <form class="p-3 bg-light rounded-4 border mb-4 row g-2" onsubmit="adminPanel.saveBlockEntry(event, '${cfg.key}', '${cfg.field}', '${mode}')">
        <div class="col-md-4"><input required name="val" class="form-control form-control-sm" placeholder="${cfg.placeholder}" /></div>
        <div class="col-md-6"><input name="reason" class="form-control form-control-sm" placeholder="Reason (optional)" /></div>
        <div class="col-md-2"><button class="btn btn-danger btn-sm w-100"><i class="bi bi-shield-x me-1"></i>Block</button></div>
      </form>
      <div class="table-responsive border rounded-4 bg-white">
        <table class="table table-hover small align-middle mb-0">
          <thead class="table-light"><tr><th>${cfg.label}</th><th>Reason</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map((b) => {
              const entryVal = b[cfg.field] || b.phone || b.ip || b.value || '';
              return `
                <tr>
                  <td class="fw-bold text-nowrap">${escapeHtml(entryVal)}${this.copyBtn(entryVal, cfg.label)}</td>
                  <td>${escapeHtml(b.reason || '—')}</td>
                  <td>${b.createdAt ? new Date(b.createdAt).toLocaleString() : '—'}</td>
                  <td><span class="badge ${b.active !== false ? 'bg-danger' : 'bg-secondary'}">${b.active !== false ? 'Blocked' : 'Inactive'}</span></td>
                  <td class="text-nowrap">
                    ${mode !== 'old' ? `<button class="btn btn-sm btn-outline-secondary py-0 me-1" onclick="adminPanel.archiveBlock('${cfg.key}', '${b.id}', '${escapeHtml(entryVal).replace(/'/g, '&#39;')}', '${escapeHtml(b.reason || '').replace(/'/g, '&#39;')}', '${mode}')">Archive</button>` : ''}
                    <button class="btn btn-sm btn-outline-danger py-0" onclick="adminPanel.deleteBlockEntry('${cfg.key}', '${b.id}', '${mode}')"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>`;
            }).join('') || '<tr><td colspan="5" class="text-center text-muted py-4">No blocked entries found.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  async saveBlockEntry(e, col, field, mode) {
    e.preventDefault();
    const f = e.target;
    const payload = { [field]: f.val.value.trim(), reason: f.reason.value.trim(), active: true, createdAt: new Date().toISOString() };
    const res = await api.post('admin/' + col, payload);
    if (res && res.ok) { showToast('Added to block list!'); this.render(mode === 'ip' ? 'ip-block' : mode === 'old' ? 'old-block-list' : 'number-block', true); }
  },

  async archiveBlock(col, id, val, reason, mode) {
    await api.post('admin/oldBlocks', { value: val, reason, source: col, active: false, createdAt: new Date().toISOString() });
    await api.del('admin/' + col + '?id=' + encodeURIComponent(id), { id });
    showToast('Moved to Old Block List');
    this.render(mode === 'ip' ? 'ip-block' : 'number-block', true);
  },

  async deleteBlockEntry(col, id, mode) {
    if (!confirm('Remove this block entry?')) return;
    const res = await api.del('admin/' + col + '?id=' + encodeURIComponent(id), { id });
    if (res && res.ok) { showToast('Removed from block list'); this.render(mode === 'ip' ? 'ip-block' : mode === 'old' ? 'old-block-list' : 'number-block', true); }
  },

  tabFraudCheck() {
    const orders = this.overview.orders || [];
    const byPhone = {};
    orders.forEach((o) => {
      const p = String(o.phone || '').trim();
      if (!p) return;
      if (!byPhone[p]) byPhone[p] = { phone: p, name: o.customerName, total: 0, cancelled: 0, returned: 0, delivered: 0, ip: o.clientIp || '' };
      byPhone[p].total++;
      const st = String(o.status || '').toLowerCase();
      if (st === 'cancelled') byPhone[p].cancelled++;
      if (st === 'returned') byPhone[p].returned++;
      if (st === 'delivered') byPhone[p].delivered++;
      if (!byPhone[p].ip && o.clientIp) byPhone[p].ip = o.clientIp;
    });
    const allRows = Object.values(byPhone).map((r) => {
      const bad = r.cancelled + r.returned;
      const ratio = r.total ? Math.round((bad / r.total) * 100) : 0;
      return { ...r, ratio, risk: ratio >= 50 ? 'high' : ratio >= 25 ? 'medium' : 'low' };
    }).sort((a, b) => (b.cancelled + b.returned) - (a.cancelled + a.returned) || b.total - a.total);
    this.fraudState = this.fraudState || { pill: 'all', search: '' };
    const fs = this.fraudState;
    const list = allRows.filter((r) => {
      if (fs.pill !== 'all' && r.risk !== fs.pill) return false;
      if (fs.search && !(String(r.name || '') + ' ' + String(r.phone || '') + ' ' + String(r.ip || '')).toLowerCase().includes(fs.search.toLowerCase())) return false;
      return true;
    });
    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-shield-exclamation text-warning me-2"></i>Fraud Check Summary (${list.length})</h5>
        <input class="form-control form-control-sm" style="width:220px;" placeholder="Search name, phone, IP..." value="${escapeHtml(fs.search)}" oninput="adminPanel.fraudState.search=this.value; adminPanel.render('fraud-check')" />
      </div>
      <div class="d-flex flex-wrap gap-2 mb-3">
        ${[
          { id: 'all', label: 'All', count: allRows.length },
          { id: 'high', label: 'High Risk', count: allRows.filter((x) => x.risk === 'high').length },
          { id: 'medium', label: 'Medium Risk', count: allRows.filter((x) => x.risk === 'medium').length },
          { id: 'low', label: 'Low Risk', count: allRows.filter((x) => x.risk === 'low').length }
        ].map((p) => `<button type="button" class="nw-counter-pill ${fs.pill === p.id ? 'active' : ''}" onclick="adminPanel.fraudState.pill='${p.id}'; adminPanel.render('fraud-check')">${p.label}<span class="nw-digit-count">${p.count}</span></button>`).join('')}
      </div>
      <div class="table-responsive border rounded-4 bg-white">
        <table class="table table-hover small align-middle mb-0">
          <thead class="table-light"><tr><th>Customer</th><th>Phone</th><th>IP</th><th>Total</th><th>Delivered</th><th>Cancelled</th><th>Returned</th><th>Risk</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map((r) => {
              const riskCls = r.risk === 'high' ? 'bg-danger' : r.risk === 'medium' ? 'bg-warning text-dark' : 'bg-success';
              const riskLbl = r.risk === 'high' ? 'High' : r.risk === 'medium' ? 'Medium' : 'Low';
              return `
                <tr>
                  <td class="fw-bold">${escapeHtml(r.name || '—')}</td>
                  <td class="text-nowrap">${escapeHtml(r.phone)}${this.copyBtn(r.phone, 'Phone')}</td>
                  <td class="text-nowrap">${r.ip ? `<code>${escapeHtml(r.ip)}</code>` : '—'}</td>
                  <td>${r.total}</td>
                  <td class="text-success fw-bold">${r.delivered}</td>
                  <td class="text-danger fw-bold">${r.cancelled}</td>
                  <td class="text-warning fw-bold">${r.returned}</td>
                  <td><span class="badge ${riskCls}">${riskLbl} (${r.ratio}%)</span></td>
                  <td class="text-nowrap">
                    <button class="btn btn-sm btn-outline-danger py-0" onclick="api.post('admin/blockedNumbers',{phone:'${escapeHtml(r.phone).replace(/'/g, '&#39;')}',reason:'Fraud Check (${riskLbl})',active:true,createdAt:new Date().toISOString()}).then(()=>{showToast('Number blocked','success'); adminPanel.render('number-block',true);})">Block</button>
                  </td>
                </tr>`;
            }).join('') || '<tr><td colspan="9" class="text-center text-muted py-4">No matching records.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  },

  tabLogs() {
    const logs = this.overview.logs || [];
    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-terminal text-success me-2"></i>System Logs</h5>
        <button class="btn btn-sm btn-outline-danger" onclick="api.del('admin/logs').then(()=>adminPanel.render('logs', true))">Clear Logs</button>
      </div>
      <div class="d-grid gap-2">${logs.slice(0, 50).map((l) => `<div class="p-2 border rounded-3 small bg-white"><strong>${escapeHtml(l.actor)}</strong>: ${escapeHtml(l.action)} <span class="text-muted float-end">${new Date(l.time).toLocaleString()}</span></div>`).join('')}</div>`;
  },

  async deleteCol(col, id, backTab) {
    if (!confirm('Delete this item?')) return;
    const res = await api.del(`admin/${col}?id=${encodeURIComponent(id)}`, { id });
    if (res && res.ok) {
      await app.refreshBootstrap();
      await this.render(backTab, true);
      showToast('Deleted!');
    } else {
      showToast((res && res.error) || 'Delete failed!', 'danger');
    }
  },

  async deleteColDirect(col, id, backTab) {
    if (!confirm('Delete this item?')) return;
    const res = await api.del(`admin/${col}?id=${encodeURIComponent(id)}`, { id });
    if (res && res.ok) {
      await this.render(backTab, true);
      showToast('Deleted!');
    } else {
      showToast((res && res.error) || 'Delete failed!', 'danger');
    }
  },

  // ==================== MODAL HELPERS (BODY-MOUNTED, ZERO BACKDROP FREEZE) ====================
  ensureBodyModal(id, html) {
    let el = document.getElementById(id);
    if (el) el.remove();
    document.body.insertAdjacentHTML('beforeend', html);
    return document.getElementById(id);
  },

  closeAdminModal(id) {
    const el = document.getElementById(id);
    if (el && window.bootstrap) {
      const inst = bootstrap.Modal.getInstance(el);
      if (inst) { try { inst.hide(); } catch (_) {} }
    }
    setTimeout(() => {
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    }, 180);
  },

  // ==================== ADS MANAGEMENT (POPUP MODAL FORM) ====================
  getAllAds() {
    if (this.overview && Array.isArray(this.overview.ads)) return this.overview.ads;
    return app.data.ads || [];
  },

  tabAds() {
    const all = this.getAllAds();
    const f = this.filters.ads;
    const pills = [
      { id: 'all', label: 'All Ads', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.active !== false).length },
      { id: 'inactive', label: 'Inactive', count: all.filter((x) => x.active === false).length }
    ];
    let list = f.pill === 'active' ? all.filter((x) => x.active !== false) : (f.pill === 'inactive' ? all.filter((x) => x.active === false) : all);
    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter((a) => String(a.title || '').toLowerCase().includes(q) || String(a.subtitle || '').toLowerCase().includes(q));
    }
    return `
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-badge-ad text-success me-2"></i>Ads Management (Homepage Side Ads)</h5>
        <button type="button" class="btn nw-btn-orange btn-sm fw-bold px-3" onclick="adminPanel.openAdModal(null)">
          <i class="bi bi-plus-circle me-1"></i>Add New Ad
        </button>
      </div>
      ${this.renderFilterPills('ads', pills, 'ads')}
      <div class="row g-3">
        ${list.length ? list.map((ad) => `
          <div class="col-md-6 col-lg-4">
            <div class="border rounded-4 bg-white overflow-hidden h-100 d-flex flex-column shadow-sm">
              ${ad.videoUrl ? `<div style="height:125px;background:#0f172a;" class="d-flex flex-column align-items-center justify-content-center text-white small"><i class="bi bi-play-circle-fill fs-2 text-warning"></i><span>Video Ad</span></div>` : (ad.image ? `<img src="${escapeHtml(ad.image)}" alt="" style="width:100%;height:125px;object-fit:cover;" />` : `<div style="height:105px;background:${escapeHtml(ad.bg || '#f1f5f9')};" class="d-flex align-items-center justify-content-center text-muted small">No Media</div>`)}
              <div class="p-3 flex-grow-1">
                <div class="d-flex justify-content-between align-items-start gap-2">
                  <strong class="small">${escapeHtml(ad.title || '')}</strong>
                  <span class="badge ${ad.active !== false ? 'bg-success' : 'bg-secondary'}">${ad.active !== false ? 'Active' : 'Inactive'}</span>
                </div>
                ${ad.subtitle ? `<div class="small text-muted mt-1">${escapeHtml(ad.subtitle)}</div>` : ''}
                ${ad.link ? `<div class="small text-truncate text-primary mt-1">${escapeHtml(ad.link)}</div>` : ''}
              </div>
              <div class="p-2 border-top d-flex gap-1 justify-content-end bg-light">
                <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.openAdModal('${ad.id}')"><i class="bi bi-pencil"></i> Edit</button>
                <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('ads','${ad.id}','ads')"><i class="bi bi-trash"></i> Delete</button>
              </div>
            </div>
          </div>`).join('') : `<div class="col-12 text-center text-muted py-5 border rounded-4 bg-white">কোনো Ad যোগ করা হয়নি। উপরের <strong>Add New Ad</strong> বাটনে ক্লিক করুন।</div>`}
      </div>`;
  },

  openAdModal(id) {
    this.editingIds.ads = id || null;
    const item = id ? this.getAllAds().find((x) => x.id === id) : null;
    const html = `
      <div class="modal fade" id="adFormModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <form class="modal-content border-0 rounded-4 overflow-hidden shadow-lg" onsubmit="adminPanel.saveAd(event)">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold">${item ? 'Edit Ad' : 'Add New Ad'}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">Ad শিরোনাম (Title)</label><input name="title" class="form-control form-control-sm" value="${escapeHtml(item?.title || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">সাব-টাইটেল (Subtitle)</label><input name="subtitle" class="form-control form-control-sm" value="${escapeHtml(item?.subtitle || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">ব্যাজ টেক্সট (Badge)</label><input name="badge" class="form-control form-control-sm" value="${escapeHtml(item?.badge || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">লিংক (Target URL)</label><input name="link" class="form-control form-control-sm" value="${escapeHtml(item?.link || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">ছবির লিংক (Image URL)</label><input id="ad-img-url" name="image" class="form-control form-control-sm" value="${escapeHtml(item?.image || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">অথবা ছবি আপলোড</label><input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.readFileToInput(event, 'ad-img-url')" /></div>
                <div class="col-12"><label class="form-label small fw-bold mb-1">ভিডিও লিংক (YouTube / MP4 Link — ঐচ্ছিক)</label><input name="videoUrl" class="form-control form-control-sm" placeholder="https://..." value="${escapeHtml(item?.videoUrl || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold mb-1">ব্যাকগ্রাউন্ড কালার / গ্রেডিয়েন্ট</label><input name="bg" class="form-control form-control-sm" value="${escapeHtml(item?.bg || '')}" /></div>
                <div class="col-md-6">
                  <label class="form-label small fw-bold mb-1">স্ট্যাটাস</label>
                  <select name="active" class="form-select form-select-sm">
                    <option value="true" ${item?.active !== false ? 'selected' : ''}>Active</option>
                    <option value="false" ${item?.active === false ? 'selected' : ''}>Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn nw-btn-green btn-sm fw-bold px-4">${item ? 'Update Ad' : 'Save Ad'}</button>
            </div>
          </form>
        </div>
      </div>`;
    const modalEl = this.ensureBodyModal('adFormModal', html);
    new bootstrap.Modal(modalEl, { backdrop: true, keyboard: true }).show();
  },

  readFileToInput(e, inputId) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const inp = document.getElementById(inputId);
      if (inp) inp.value = ev.target.result;
    };
    reader.readAsDataURL(file);
  },

  async saveAd(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      id: this.editingIds.ads || undefined,
      title: f.title.value.trim(),
      subtitle: f.subtitle.value.trim(),
      badge: f.badge.value.trim(),
      link: f.link.value.trim(),
      image: f.image.value.trim(),
      videoUrl: f.videoUrl ? f.videoUrl.value.trim() : '',
      bg: f.bg.value.trim(),
      active: f.active.value === 'true'
    };
    const res = this.editingIds.ads ? await api.put('admin/ads', payload) : await api.post('admin/ads', payload);
    if (res && res.ok) {
      this.closeAdminModal('adFormModal');
      this.editingIds.ads = null;
      await app.refreshBootstrap();
      await this.render('ads', true);
      showToast('Ad saved!');
    } else showToast((res && res.error) || 'Failed to save Ad', 'danger');
  },

  // ==================== LANDING PAGES MANAGEMENT (BODY-MOUNTED SCROLLABLE POPUP MODAL, ALL 28 FIELDS) ====================
  getAllLandingPages() {
    if (this.overview && Array.isArray(this.overview.landingPages)) return this.overview.landingPages;
    return app.data.landingPages || [];
  },

  tabLandingPages() {
    const all = this.getAllLandingPages();
    const f = this.filters.landingPages;
    const pills = [
      { id: 'all', label: 'All', count: all.length },
      { id: 'active', label: 'Active', count: all.filter((x) => x.status !== 'Draft').length },
      { id: 'draft', label: 'Draft', count: all.filter((x) => x.status === 'Draft').length },
      { id: 'free', label: 'Free Delivery', count: all.filter((x) => !!x.freeDelivery).length }
    ];

    let list = [...all];
    if (f.pill === 'active') list = list.filter((x) => x.status !== 'Draft');
    if (f.pill === 'draft') list = list.filter((x) => x.status === 'Draft');
    if (f.pill === 'free') list = list.filter((x) => !!x.freeDelivery);
    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter((x) => String(x.title || '').toLowerCase().includes(q) || String(x.slug || '').toLowerCase().includes(q));
    }

    return `
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-window-sidebar text-success me-2"></i>Landing Pages Management</h5>
        <div class="d-flex gap-2 align-items-center flex-wrap">
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn ${this.lpViewMode === 'card' ? 'btn-success' : 'btn-outline-secondary'}" onclick="adminPanel.lpViewMode='card';adminPanel.render('landing-pages')"><i class="bi bi-grid-3x3-gap"></i> Card</button>
            <button type="button" class="btn ${this.lpViewMode === 'list' ? 'btn-success' : 'btn-outline-secondary'}" onclick="adminPanel.lpViewMode='list';adminPanel.render('landing-pages')"><i class="bi bi-list-ul"></i> List</button>
          </div>
          <button type="button" class="btn nw-btn-orange btn-sm fw-bold px-3" onclick="adminPanel.openLpModal(null)">
            <i class="bi bi-plus-circle me-1"></i>Create Landing Page
          </button>
        </div>
      </div>
      ${this.renderFilterPills('landingPages', pills, 'landing-pages')}

      ${this.lpViewMode === 'card' ? `
        <div class="row g-3">
          ${list.length ? list.map((lp) => `
            <div class="col-md-6 col-lg-4">
              <div class="border rounded-4 bg-white overflow-hidden h-100 d-flex flex-column shadow-sm">
                ${lp.heroImage ? `<img src="${escapeHtml(lp.heroImage)}" style="width:100%;height:150px;object-fit:cover;" />` : `<div class="bg-light text-muted small d-flex align-items-center justify-content-center" style="height:110px;">No Hero Image</div>`}
                <div class="p-3 flex-grow-1">
                  <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <h6 class="fw-bold mb-0">${escapeHtml(lp.title)}</h6>
                    <span class="badge ${lp.status !== 'Draft' ? 'bg-success' : 'bg-secondary'}">${escapeHtml(lp.status || 'Active')}</span>
                  </div>
                  <div class="small text-muted mb-1">/landing.html?slug=${escapeHtml(lp.slug)}</div>
                  <div class="fw-bold text-success">${lp.offerPrice ? '৳' + Number(lp.offerPrice).toLocaleString() : ''} ${lp.freeDelivery ? '<span class="badge bg-info text-dark ms-1">Free Delivery</span>' : ''}</div>
                </div>
                <div class="p-2 border-top bg-light d-flex gap-1 justify-content-between">
                  <button type="button" class="btn btn-xs btn-outline-success" onclick="adminPanel.quickViewLp('${lp.id}')"><i class="bi bi-eye"></i> Quick View</button>
                  <div class="d-flex gap-1">
                    <a href="/landing.html?slug=${encodeURIComponent(lp.slug)}" target="_blank" class="btn btn-xs btn-outline-dark"><i class="bi bi-box-arrow-up-right"></i></a>
                    <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.openLpModal('${lp.id}')"><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('landingPages','${lp.id}','landing-pages')"><i class="bi bi-trash"></i></button>
                  </div>
                </div>
              </div>
            </div>`).join('') : `<div class="col-12 text-center text-muted py-5 border rounded-4 bg-white">কোনো ল্যান্ডিং পেজ তৈরি করা হয়নি। উপরের <strong>Create Landing Page</strong> বাটনে ক্লিক করুন।</div>`}
        </div>
      ` : `
        <div class="table-responsive bg-white rounded-4 border">
          <table class="table table-hover align-middle mb-0 small">
            <thead class="table-light"><tr><th>Title</th><th>Slug</th><th>Price</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
            <tbody>
              ${list.length ? list.map((lp) => `
                <tr>
                  <td class="fw-bold">${escapeHtml(lp.title)}</td>
                  <td><code>${escapeHtml(lp.slug)}</code></td>
                  <td>${lp.offerPrice ? '৳' + Number(lp.offerPrice).toLocaleString() : '-'}</td>
                  <td><span class="badge ${lp.status !== 'Draft' ? 'bg-success' : 'bg-secondary'}">${escapeHtml(lp.status || 'Active')}</span></td>
                  <td class="text-end">
                    <button type="button" class="btn btn-xs btn-outline-success" onclick="adminPanel.quickViewLp('${lp.id}')"><i class="bi bi-eye"></i></button>
                    <a href="/landing.html?slug=${encodeURIComponent(lp.slug)}" target="_blank" class="btn btn-xs btn-outline-dark"><i class="bi bi-box-arrow-up-right"></i></a>
                    <button type="button" class="btn btn-xs btn-outline-primary" onclick="adminPanel.openLpModal('${lp.id}')"><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteCol('landingPages','${lp.id}','landing-pages')"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>`).join('') : `<tr><td colspan="5" class="text-center text-muted py-4">কোনো ল্যান্ডিং পেজ তৈরি করা হয়নি।</td></tr>`}
            </tbody>
          </table>
        </div>
      `}`;
  },

  openLpModal(id) {
    this.lpEditingId = id || null;
    const item = id ? this.getAllLandingPages().find((x) => x.id === id) : null;
    this.lpDraftGallery = item && Array.isArray(item.gallery) ? [...item.gallery] : [];
    this.lpDraftSelectedProducts = item && Array.isArray(item.selectedProducts) ? [...item.selectedProducts] : [];

    const html = `
      <div class="modal fade" id="lpFormModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
          <form class="modal-content border-0 rounded-4 overflow-hidden shadow-lg" onsubmit="adminPanel.saveLandingPage(event)">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold">${item ? 'Edit Landing Page' : 'Create New Landing Page'}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-4"><label class="form-label small fw-bold">ক্যাম্পেইন শিরোনাম (Title) *</label><input required name="title" class="form-control form-control-sm" value="${escapeHtml(item?.title || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">ল্যান্ডিং পেজ স্লাগ (URL Slug) *</label><input required name="slug" class="form-control form-control-sm" value="${escapeHtml(item?.slug || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">সাব-হেডলাইন (Subtitle)</label><input name="subtitle" class="form-control form-control-sm" value="${escapeHtml(item?.subtitle || '')}" /></div>

                <div class="col-md-3"><label class="form-label small fw-bold">অফার ব্যাজ টেক্সট (Offer Badge)</label><input name="offerBadge" class="form-control form-control-sm" value="${escapeHtml(item?.offerBadge || '')}" /></div>
                <div class="col-md-3"><label class="form-label small fw-bold">রেগুলার মূল্য (Regular Price)</label><input type="number" name="regularPrice" class="form-control form-control-sm" value="${escapeHtml(item?.regularPrice ?? '')}" /></div>
                <div class="col-md-3"><label class="form-label small fw-bold">অফার মূল্য (Offer Price)</label><input type="number" name="offerPrice" class="form-control form-control-sm" value="${escapeHtml(item?.offerPrice ?? '')}" /></div>
                <div class="col-md-3"><label class="form-label small fw-bold">কাউন্টডাউন টাইমার (ঘণ্টা)</label><input type="number" name="countdownHours" class="form-control form-control-sm" value="${escapeHtml(item?.countdownHours ?? '')}" /></div>

                <div class="col-md-4"><label class="form-label small fw-bold">অর্ডার বাটন টেক্সট (CTA Button)</label><input name="ctaButton" class="form-control form-control-sm" value="${escapeHtml(item?.ctaButton || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">উপরের প্রমো নোটিশ বার (Top Promo Bar Text)</label><input name="topPromoBar" class="form-control form-control-sm" value="${escapeHtml(item?.topPromoBar || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">ফ্রি গিফট বা বিশেষ অফার নোট (Gift / Special Note)</label><input name="giftNote" class="form-control form-control-sm" value="${escapeHtml(item?.giftNote || '')}" /></div>

                <div class="col-md-4"><label class="form-label small fw-bold">কাস্টম কালার অপশন (Custom Color Options)</label><input name="customColors" class="form-control form-control-sm" value="${escapeHtml(item?.customColors || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">কাস্টম সাইজ অপশন (Custom Size Options)</label><input name="customSizes" class="form-control form-control-sm" value="${escapeHtml(item?.customSizes || '')}" /></div>
                <div class="col-md-4"><label class="form-label small fw-bold">ডিরেক্ট হটলাইন নম্বর (Hotline Number)</label><input name="hotline" class="form-control form-control-sm" value="${escapeHtml(item?.hotline || '')}" /></div>

                <div class="col-md-4">
                  <label class="form-label small fw-bold">কালার থিম (Color Theme)</label>
                  <select name="colorTheme" class="form-select form-select-sm">
                    <option value="green" ${item?.colorTheme === 'green' || !item?.colorTheme ? 'selected' : ''}>Emerald Green</option>
                    <option value="orange" ${item?.colorTheme === 'orange' ? 'selected' : ''}>Orange Fire</option>
                    <option value="blue" ${item?.colorTheme === 'blue' ? 'selected' : ''}>Royal Blue</option>
                    <option value="dark" ${item?.colorTheme === 'dark' ? 'selected' : ''}>Dark Slate</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label small fw-bold">স্ট্যাটাস (Status)</label>
                  <select name="status" class="form-select form-select-sm">
                    <option value="Active" ${item?.status !== 'Draft' ? 'selected' : ''}>Active</option>
                    <option value="Draft" ${item?.status === 'Draft' ? 'selected' : ''}>Draft</option>
                  </select>
                </div>
                <div class="col-md-4 d-flex align-items-end">
                  <div class="form-check form-switch mb-1">
                    <input class="form-check-input" type="checkbox" name="freeDelivery" id="lp-free-del" ${item?.freeDelivery ? 'checked' : ''} />
                    <label class="form-check-label small fw-bold" for="lp-free-del">ফ্রি ডেলিভারি (Free Delivery)</label>
                  </div>
                </div>

                <div class="col-md-6">
                  <label class="form-label small fw-bold">পণ্য সার্চ (Product Search)</label>
                  <input type="text" id="lp-prod-search-inp" class="form-control form-control-sm mb-2" oninput="adminPanel.renderLpProductPickers(this.value)" />
                  <div id="lp-prod-list" class="border rounded-3 bg-white p-2" style="max-height:130px;overflow-y:auto;"></div>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-bold">নির্বাচিত পণ্যসমূহ (Selected Products)</label>
                  <div id="lp-selected-prods" class="border rounded-3 bg-white p-2 d-flex flex-wrap gap-1" style="min-height:60px;"></div>
                </div>

                <div class="col-md-6"><label class="form-label small fw-bold">মেইন হিরো ব্যানার ছবি (Hero Banner Image URL)</label><input id="lp-hero-img-inp" name="heroImage" class="form-control form-control-sm" value="${escapeHtml(item?.heroImage || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold">অথবা হিরো ব্যানার আপলোড</label><input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.readFileToInput(event, 'lp-hero-img-inp')" /></div>

                <div class="col-12 border-top pt-3">
                  <label class="form-label small fw-bold">অতিরিক্ত ফটো গ্যালারি (Additional Photo Gallery)</label>
                  <div class="row g-2 align-items-end mb-2">
                    <div class="col-md-4"><label class="form-label small mb-0">ছবির লিঙ্ক (Image URL)</label><input id="lp-gal-url" class="form-control form-control-sm" /></div>
                    <div class="col-md-3"><label class="form-label small mb-0">অথবা আপলোড</label><input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.readFileToInput(event, 'lp-gal-url')" /></div>
                    <div class="col-md-3"><label class="form-label small mb-0">ছবির ক্যাপশন (Image Caption)</label><input id="lp-gal-cap" class="form-control form-control-sm" /></div>
                    <div class="col-md-2"><button type="button" class="btn btn-outline-success btn-sm w-100" onclick="adminPanel.addLpGalleryItem()">+ Add Photo</button></div>
                  </div>
                  <div id="lp-gal-list" class="d-flex flex-wrap gap-2"></div>
                </div>

                <div class="col-md-6"><label class="form-label small fw-bold">YouTube ভিডিও লিঙ্ক (Product / Review Video)</label><input name="youtubeUrl" class="form-control form-control-sm" value="${escapeHtml(item?.youtubeUrl || '')}" /></div>
                <div class="col-md-6"><label class="form-label small fw-bold">ভিডিও শিরোনাম (Video Title)</label><input name="videoTitle" class="form-control form-control-sm" value="${escapeHtml(item?.videoTitle || '')}" /></div>

                <div class="col-md-4"><label class="form-label small fw-bold">বিস্তারিত বিবরণ (Detailed Description)</label><textarea name="description" rows="3" class="form-control form-control-sm">${escapeHtml(item?.description || '')}</textarea></div>
                <div class="col-md-4"><label class="form-label small fw-bold">পণ্যের স্পেসিফিকেশন (Product Specifications)</label><textarea name="specifications" rows="3" class="form-control form-control-sm">${escapeHtml(item?.specifications || '')}</textarea></div>
                <div class="col-md-4"><label class="form-label small fw-bold">বিশেষ সুবিধাসমূহ / কেন আমাদের থেকে কিনবেন</label><textarea name="benefits" rows="3" class="form-control form-control-sm">${escapeHtml(item?.benefits || '')}</textarea></div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn nw-btn-orange btn-sm fw-bold px-4">${item ? 'Update Landing Page' : 'Create Landing Page'}</button>
            </div>
          </form>
        </div>
      </div>`;

    const modalEl = this.ensureBodyModal('lpFormModal', html);
    this.renderLpProductPickers('');
    this.renderLpGalleryDraft();
    new bootstrap.Modal(modalEl, { backdrop: true, keyboard: true }).show();
  },

  renderLpProductPickers(query) {
    const allProds = app.data.products || [];
    const q = String(query || '').toLowerCase();
    const filtered = q ? allProds.filter((p) => String(p.name || '').toLowerCase().includes(q) || String(p.sku || '').toLowerCase().includes(q)) : allProds.slice(0, 15);
    const listEl = document.getElementById('lp-prod-list');
    if (listEl) {
      listEl.innerHTML = filtered.map((p) => `
        <div class="d-flex justify-content-between align-items-center small py-1 border-bottom">
          <span class="text-truncate">${escapeHtml(p.name)}</span>
          <button type="button" class="btn btn-xs ${this.lpDraftSelectedProducts.includes(p.id) ? 'btn-success' : 'btn-outline-success'}" onclick="adminPanel.toggleLpProduct('${p.id}')">${this.lpDraftSelectedProducts.includes(p.id) ? 'Selected' : 'Add'}</button>
        </div>`).join('');
    }
    const selEl = document.getElementById('lp-selected-prods');
    if (selEl) {
      selEl.innerHTML = this.lpDraftSelectedProducts.map((id) => {
        const p = allProds.find((x) => x.id === id);
        return `<span class="badge bg-success-subtle text-success border">${escapeHtml(p ? p.name : id)} <button type="button" class="btn-close ms-1" style="font-size:0.55rem;" onclick="adminPanel.toggleLpProduct('${id}')"></button></span>`;
      }).join('');
    }
  },

  renderLpGalleryDraft() {
    const el = document.getElementById('lp-gal-list');
    if (!el) return;
    el.innerHTML = this.lpDraftGallery.map((g, i) => `
      <div class="border rounded-3 p-1 bg-white d-flex align-items-center gap-2 small">
        <img src="${escapeHtml(g.url)}" style="width:40px;height:40px;object-fit:cover;border-radius:6px;" />
        <span>${escapeHtml(g.caption || '')}</span>
        <button type="button" class="btn-close" style="font-size:0.65rem;" onclick="adminPanel.lpDraftGallery.splice(${i},1);adminPanel.renderLpGalleryDraft()"></button>
      </div>`).join('');
  },

  toggleLpProduct(id) {
    const idx = this.lpDraftSelectedProducts.indexOf(id);
    if (idx > -1) this.lpDraftSelectedProducts.splice(idx, 1);
    else this.lpDraftSelectedProducts.push(id);
    const q = document.getElementById('lp-prod-search-inp')?.value || '';
    this.renderLpProductPickers(q);
  },

  addLpGalleryItem() {
    const urlEl = document.getElementById('lp-gal-url');
    const capEl = document.getElementById('lp-gal-cap');
    const url = urlEl?.value.trim();
    if (!url) return showToast('ছবির লিংক বা আপলোড দিন', 'warning');
    this.lpDraftGallery.push({ url, caption: capEl?.value.trim() || '' });
    if (urlEl) urlEl.value = '';
    if (capEl) capEl.value = '';
    this.renderLpGalleryDraft();
  },

  quickViewLp(id) {
    const lp = this.getAllLandingPages().find((x) => x.id === id);
    if (!lp) return;
    const html = `
      <div class="modal fade" id="lpQuickViewModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
            <div class="modal-header bg-dark text-white">
              <h5 class="modal-title fw-bold">${escapeHtml(lp.title || 'Quick View')}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                ${lp.heroImage ? `<div class="col-md-5"><img src="${escapeHtml(lp.heroImage)}" class="img-fluid rounded-3" /></div>` : ''}
                <div class="${lp.heroImage ? 'col-md-7' : 'col-12'}">
                  <div class="mb-2"><span class="badge ${lp.status !== 'Draft' ? 'bg-success' : 'bg-secondary'}">${escapeHtml(lp.status || 'Active')}</span> ${lp.freeDelivery ? '<span class="badge bg-info text-dark">Free Delivery</span>' : ''}</div>
                  ${lp.subtitle ? `<p class="text-muted small mb-2">${escapeHtml(lp.subtitle)}</p>` : ''}
                  <div class="fs-5 fw-bold text-success mb-2">${lp.offerPrice ? '৳' + Number(lp.offerPrice).toLocaleString() : ''} ${lp.regularPrice ? `<small class="text-muted text-decoration-line-through ms-1">৳${Number(lp.regularPrice).toLocaleString()}</small>` : ''}</div>
                  <div class="small mb-2"><strong>URL:</strong> <code>/landing.html?slug=${escapeHtml(lp.slug)}</code></div>
                  ${lp.hotline ? `<div class="small mb-2"><strong>Hotline:</strong> ${escapeHtml(lp.hotline)}</div>` : ''}
                  <a href="/landing.html?slug=${encodeURIComponent(lp.slug)}" target="_blank" class="btn nw-btn-green btn-sm mt-2"><i class="bi bi-box-arrow-up-right me-1"></i>Open Live Page</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    const modalEl = this.ensureBodyModal('lpQuickViewModal', html);
    new bootstrap.Modal(modalEl, { backdrop: true, keyboard: true }).show();
  },

  async saveLandingPage(e) {
    e.preventDefault();
    const f = e.target;
    const payload = {
      id: this.lpEditingId || undefined,
      title: f.title.value.trim(),
      slug: f.slug.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      subtitle: f.subtitle.value.trim(),
      offerBadge: f.offerBadge.value.trim(),
      regularPrice: Number(f.regularPrice.value || 0),
      offerPrice: Number(f.offerPrice.value || 0),
      countdownHours: Number(f.countdownHours.value || 0),
      ctaButton: f.ctaButton.value.trim(),
      topPromoBar: f.topPromoBar.value.trim(),
      giftNote: f.giftNote.value.trim(),
      customColors: f.customColors.value.trim(),
      customSizes: f.customSizes.value.trim(),
      hotline: f.hotline.value.trim(),
      colorTheme: f.colorTheme.value,
      status: f.status.value,
      freeDelivery: !!f.freeDelivery.checked,
      selectedProducts: this.lpDraftSelectedProducts,
      heroImage: f.heroImage.value.trim(),
      gallery: this.lpDraftGallery,
      youtubeUrl: f.youtubeUrl.value.trim(),
      videoTitle: f.videoTitle.value.trim(),
      description: f.description.value.trim(),
      specifications: f.specifications.value.trim(),
      benefits: f.benefits.value.trim(),
      active: f.status.value !== 'Draft'
    };
    const res = this.lpEditingId ? await api.put('admin/landingPages', payload) : await api.post('admin/landingPages', payload);
    if (res && res.ok) {
      this.closeAdminModal('lpFormModal');
      this.lpEditingId = null;
      await app.refreshBootstrap();
      await this.render('landing-pages', true);
      showToast('Landing Page saved!');
    } else showToast((res && res.error) || 'Failed to save Landing Page', 'danger');
  },

  // ==================== ADMIN LIVE SUPPORT ====================
  tabLiveSupport() {
    setTimeout(() => this.loadSupportConversations(), 50);
    if (this._supportTimer) clearInterval(this._supportTimer);
    this._supportTimer = setInterval(() => {
      if (document.getElementById('adm-ls-list')) this.loadSupportConversations();
      else { clearInterval(this._supportTimer); this._supportTimer = null; }
    }, 5000);
    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0"><i class="bi bi-chat-dots-fill text-success me-2"></i>Live Support Messages</h5>
        <div class="d-flex gap-2 align-items-center">
          <span class="badge bg-success-subtle text-success"><i class="bi bi-broadcast me-1"></i>Live</span>
          <button class="btn btn-sm btn-outline-success" onclick="adminPanel.loadSupportConversations()"><i class="bi bi-arrow-clockwise me-1"></i>Refresh</button>
        </div>
      </div>
      <div class="row g-3">
        <div class="col-md-4">
          <div class="border rounded-4 bg-white overflow-hidden" style="min-height:460px;">
            <div class="p-2 bg-light border-bottom fw-bold small">Conversations (Latest Top)</div>
            <div id="adm-ls-list" class="list-group list-group-flush"></div>
          </div>
        </div>
        <div class="col-md-8">
          <div class="border rounded-4 bg-white d-flex flex-column" style="height:460px;">
            <div id="adm-ls-head" class="p-2 px-3 bg-light border-bottom small fw-bold d-flex flex-wrap justify-content-between align-items-center gap-2">একটি কথোপকথন নির্বাচন করুন</div>
            <div id="adm-ls-msgs" class="flex-grow-1 p-3 overflow-auto d-flex flex-column gap-2" style="background:#f8fafc;"></div>
            <form class="p-2 border-top d-flex gap-2" onsubmit="adminPanel.sendAdminSupportReply(event)">
              <input id="adm-ls-img" class="form-control form-control-sm" style="max-width:160px;" placeholder="Image URL (optional)" />
              <input id="adm-ls-reply" class="form-control form-control-sm" placeholder="উত্তর লিখুন..." />
              <button type="submit" class="btn nw-btn-green btn-sm fw-bold px-3">Send</button>
            </form>
          </div>
        </div>
      </div>`;
  },

  async loadSupportConversations() {
    const res = await api.get('admin/support/conversations');
    if (!res || !res.ok) return;
    this.supportConversations = (res.conversations || []).sort((a, b) => (b.lastMessageAt || '').localeCompare(a.lastMessageAt || ''));
    const listEl = document.getElementById('adm-ls-list');
    if (!listEl) return;
    if (!this.supportConversations.length) {
      listEl.innerHTML = `<div class="p-3 text-muted small text-center">কোনো মেসেজ নেই।</div>`;
      return;
    }
    if (!this.supportActiveEmail || !this.supportConversations.some((c) => c.customerEmail === this.supportActiveEmail)) {
      this.supportActiveEmail = this.supportConversations[0].customerEmail;
    }
    listEl.innerHTML = this.supportConversations.map((c) => `
      <button type="button" class="list-group-item list-group-item-action ${c.customerEmail === this.supportActiveEmail ? 'active' : ''}" onclick="adminPanel.selectSupportConv('${escapeHtml(c.customerEmail)}')">
        <div class="d-flex justify-content-between align-items-center">
          <strong class="small text-truncate">${escapeHtml(c.customerName)} ${c.blocked ? '<span class="badge bg-danger ms-1">Blocked</span>' : ''}</strong>
          ${c.unreadCount ? `<span class="badge bg-danger rounded-pill">${c.unreadCount}</span>` : ''}
        </div>
        <div class="small opacity-75 text-truncate">${escapeHtml(c.customerEmail)}</div>
      </button>`).join('');
    this.renderActiveSupportConv();
  },

  selectSupportConv(email) {
    this.supportActiveEmail = email;
    this.loadSupportConversations();
  },

  async deleteSupportMsg(id) {
    if (!confirm('এই মেসেজটি ডিলিট করবেন?')) return;
    const res = await api.del('admin/support/message?id=' + encodeURIComponent(id), { id });
    if (res && res.ok) { showToast('মেসেজ ডিলিট হয়েছে!', 'success'); this.loadSupportConversations(); }
    else showToast('ডিলিট করতে সমস্যা হয়েছে।', 'danger');
  },

  async deleteSupportConv(email) {
    if (!confirm('এই কাস্টমারের সম্পূর্ণ চ্যাট হিস্ট্রি ডিলিট করবেন?')) return;
    const res = await api.del('admin/support/conversation?email=' + encodeURIComponent(email), { customerEmail: email });
    if (res && res.ok) { this.supportActiveEmail = null; showToast('কথোপকথন ডিলিট হয়েছে!', 'success'); this.loadSupportConversations(); }
    else showToast('ডিলিট করতে সমস্যা হয়েছে।', 'danger');
  },

  async toggleSupportBlock(email, phone, shouldBlock) {
    const res = await api.post('admin/support/block', { customerEmail: email, customerPhone: phone, block: shouldBlock });
    if (res && res.ok) {
      showToast(shouldBlock ? 'কাস্টমার ব্লক করা হয়েছে!' : 'কাস্টমার আনব্লক করা হয়েছে!', 'success');
      this.loadSupportConversations();
    } else showToast('আপডেট করা যায়নি।', 'danger');
  },

  renderActiveSupportConv() {
    const conv = this.supportConversations.find((c) => c.customerEmail === this.supportActiveEmail);
    const headEl = document.getElementById('adm-ls-head');
    const msgsEl = document.getElementById('adm-ls-msgs');
    if (!headEl || !msgsEl) return;
    if (!conv) {
      headEl.textContent = 'একটি কথোপকথন নির্বাচন করুন';
      msgsEl.innerHTML = '';
      return;
    }
    headEl.innerHTML = `
      <div>
        <span>${escapeHtml(conv.customerName)}</span>
        <span class="text-muted fw-normal ms-1">(${escapeHtml(conv.customerEmail)})</span>
      </div>
      <div class="d-flex gap-1">
        <button type="button" class="btn btn-xs ${conv.blocked ? 'btn-success' : 'btn-warning'}" onclick="adminPanel.toggleSupportBlock('${escapeHtml(conv.customerEmail)}','${escapeHtml(conv.customerPhone || '')}',${conv.blocked ? 'false' : 'true'})">
          <i class="bi bi-shield-x me-1"></i>${conv.blocked ? 'Unblock' : 'Block'}
        </button>
        <button type="button" class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteSupportConv('${escapeHtml(conv.customerEmail)}')">
          <i class="bi bi-trash me-1"></i>Delete Chat
        </button>
      </div>`;
    const sortedMsgs = [...(conv.messages || [])].sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    msgsEl.innerHTML = sortedMsgs.map((m) => `
      <div class="d-flex ${m.sender === 'admin' ? 'justify-content-end' : 'justify-content-start'}">
        <div class="p-2 px-3 rounded-3 shadow-sm small ${m.sender === 'admin' ? 'bg-success text-white' : 'bg-white border'}" style="max-width:78%;">
          ${m.text ? `<div>${escapeHtml(m.text)}</div>` : ''}
          ${m.image ? `<img src="${escapeHtml(m.image)}" alt="" class="img-fluid rounded mt-1" style="max-height:180px;" />` : ''}
          <div class="d-flex justify-content-between align-items-center gap-2 mt-1" style="font-size:0.68rem;opacity:0.8;">
            <span>${m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}</span>
            <button type="button" class="btn btn-link p-0 ${m.sender === 'admin' ? 'text-white' : 'text-danger'}" style="font-size:0.75rem;" onclick="adminPanel.deleteSupportMsg('${m.id}')" title="Delete message"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>`).join('');
    msgsEl.scrollTop = msgsEl.scrollHeight;
  },

  async sendAdminSupportReply(e) {
    e.preventDefault();
    if (!this.supportActiveEmail) return showToast('Select a conversation first', 'warning');
    const textEl = document.getElementById('adm-ls-reply');
    const imgEl = document.getElementById('adm-ls-img');
    const res = await api.post('admin/support/reply', {
      customerEmail: this.supportActiveEmail,
      text: textEl.value.trim(),
      image: imgEl.value.trim()
    });
    if (res && res.ok) {
      textEl.value = '';
      imgEl.value = '';
      this.loadSupportConversations();
    } else showToast((res && res.error) || 'Failed to reply', 'danger');
  }

};
