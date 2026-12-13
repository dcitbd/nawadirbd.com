/**
 * NAWADIR BD - Upgraded Admin Panel
 * Features Collapsible Accordion Sidebar, Digital Counters, Search & Filters on Products & Orders
 */
const adminPanel = {
  overview: {
    orders: [], incompleteOrders: [], customOrders: [], customers: [],
    reviews: [], admins: [], workers: [], workHistory: [], logs: []
  },
  currentTab: 'dashboard',
  editingProductId: null,
  bulkRows: [],
  reportPeriod: 'daily',
  prodFilter: { search: '', category: '', status: '' },
  orderFilter: { search: '', status: '', payment: '' },

  async render(tab = 'dashboard') {
    this.currentTab = tab;
    const root = document.getElementById('app-root');
    if (!app.data.admin) {
      root.innerHTML = this.viewLogin();
      return;
    }

    const res = await api.get('admin/overview');
    if (!res.ok) {
      app.data.admin = null;
      root.innerHTML = this.viewLogin();
      return;
    }
    this.overview = res;

    const prodTabs = ['products', 'add-product', 'bulk-add', 'brands', 'categories', 'variants', 'banners', 'popups'];
    const orderTabs = ['orders', 'incomplete-orders', 'custom-orders', 'customers', 'reviews'];
    const teamTabs = ['admins', 'workers', 'work-history'];
    const settingTabs = ['site-settings', 'payment-settings', 'delivery-settings', 'coupon-settings', 'profile', 'logs'];

    const isProdOpen = prodTabs.includes(tab);
    const isOrderOpen = orderTabs.includes(tab);
    const isTeamOpen = teamTabs.includes(tab);
    const isSettingOpen = settingTabs.includes(tab);

    root.innerHTML = `
      <div class="row g-3">
        <div class="col-lg-3">
          <div class="nw-panel-sidebar">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom border-secondary">
              <div>
                <div class="fw-bold text-white">NAWADIR ADMIN</div>
                <small class="text-success">${escapeHtml(res.storageEngine || 'Cloudflare Storage')}</small>
              </div>
              <span class="badge bg-success">LIVE</span>
            </div>

            <nav class="nav flex-column" style="max-height:76vh; overflow-y:auto;">
              ${this.navItem('dashboard', 'bi-speedometer2', 'Digital Dashboard')}

              <!-- Collapsible Group: Products Management -->
              <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#grp-products" aria-expanded="${isProdOpen}">
                <span><i class="bi bi-box-seam me-2 text-warning"></i>Products Management</span>
                <i class="bi bi-chevron-down small"></i>
              </button>
              <div class="collapse ${isProdOpen ? 'show' : ''} nw-sidebar-sublist" id="grp-products">
                ${this.navItem('products', 'bi-list-ul', 'Products List')}
                ${this.navItem('add-product', 'bi-plus-circle', 'Add Products')}
                ${this.navItem('bulk-add', 'bi-file-earmark-spreadsheet', 'Bulk Add Products')}
                ${this.navItem('brands', 'bi-award', 'Brand Management')}
                ${this.navItem('categories', 'bi-diagram-3', 'Category Management')}
                ${this.navItem('variants', 'bi-sliders', 'Variant Management')}
                ${this.navItem('banners', 'bi-images', 'Banner Management')}
                ${this.navItem('popups', 'bi-window-stack', 'Popup Management')}
              </div>

              <!-- Collapsible Group: Order & Customers -->
              <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#grp-orders" aria-expanded="${isOrderOpen}">
                <span><i class="bi bi-bag-check me-2 text-info"></i>Order & Customers</span>
                <i class="bi bi-chevron-down small"></i>
              </button>
              <div class="collapse ${isOrderOpen ? 'show' : ''} nw-sidebar-sublist" id="grp-orders">
                ${this.navItem('orders', 'bi-receipt', `Order List (${res.orders.length})`)}
                ${this.navItem('incomplete-orders', 'bi-cart-dash', `Incomplete (${res.incompleteOrders.length})`)}
                ${this.navItem('custom-orders', 'bi-chat-square-text', `Custom Orders (${res.customOrders.length})`)}
                ${this.navItem('customers', 'bi-people', 'Customers List')}
                ${this.navItem('reviews', 'bi-star', 'Reviews')}
              </div>

              ${this.navItem('reports', 'bi-bar-chart-line', 'Report Center')}

              <!-- Collapsible Group: Admin & Workers -->
              <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#grp-team" aria-expanded="${isTeamOpen}">
                <span><i class="bi bi-person-badge me-2 text-success"></i>Admin & Workers</span>
                <i class="bi bi-chevron-down small"></i>
              </button>
              <div class="collapse ${isTeamOpen ? 'show' : ''} nw-sidebar-sublist" id="grp-team">
                ${this.navItem('admins', 'bi-shield-check', 'Admin List')}
                ${this.navItem('workers', 'bi-people-fill', 'Worker List')}
                ${this.navItem('work-history', 'bi-clock-history', 'Work History')}
              </div>

              <!-- Collapsible Group: Settings -->
              <button class="nw-sidebar-group-btn" type="button" data-bs-toggle="collapse" data-bs-target="#grp-settings" aria-expanded="${isSettingOpen}">
                <span><i class="bi bi-gear me-2 text-light"></i>Settings</span>
                <i class="bi bi-chevron-down small"></i>
              </button>
              <div class="collapse ${isSettingOpen ? 'show' : ''} nw-sidebar-sublist" id="grp-settings">
                ${this.navItem('site-settings', 'bi-globe', 'Site Settings')}
                ${this.navItem('payment-settings', 'bi-credit-card', 'Payment Methods')}
                ${this.navItem('delivery-settings', 'bi-truck', 'Delivery Area & Fee')}
                ${this.navItem('coupon-settings', 'bi-ticket-perforated', 'Offers & Coupons')}
                ${this.navItem('profile', 'bi-person-gear', 'Profile Update')}
                ${this.navItem('logs', 'bi-terminal', 'System Logs')}
              </div>

              <a class="nav-link text-danger mt-3" onclick="adminPanel.logout()"><span><i class="bi bi-box-arrow-left me-2"></i>Logout</span></a>
            </nav>
          </div>
        </div>
        <div class="col-lg-9">
          <div class="nw-card p-3 p-md-4">${this.renderTabContent(tab)}</div>
        </div>
      </div>`;
    setTimeout(animateDigitalCounters, 50);
  },

  navItem(id, icon, label) {
    return `<a class="nav-link ${this.currentTab === id ? 'active' : ''}" onclick="adminPanel.render('${id}')"><span><i class="bi ${icon} me-2"></i>${label}</span></a>`;
  },

  viewLogin() {
    return `
      <div class="nw-card p-4 p-md-5 mx-auto" style="max-width:440px;">
        <div class="text-center mb-4">
          <img src="/assets/img/logo.jpg" style="width:68px;height:68px;border-radius:14px;" class="mb-2" />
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
    showSmartLoader();
    const res = await api.post('admin/login', { email: f.email.value, password: f.password.value });
    hideSmartLoader();
    if (res.ok) {
      app.data.admin = res.admin;
      showToast('Admin login successful!');
      if (document.body.dataset.page === 'admin-login') window.location.href = '/admin.html';
      else this.render('dashboard');
    } else showToast(res.error || 'Invalid credentials', 'danger');
  },

  async logout() {
    await api.post('admin/logout');
    app.data.admin = null;
    window.location.href = '/index.html';
  },

  renderTabContent(tab) {
    switch (tab) {
      case 'dashboard': return this.tabDashboard();
      case 'products': return this.tabProducts();
      case 'add-product': return this.tabAddProduct();
      case 'bulk-add': return this.tabBulkAdd();
      case 'brands': return this.tabSimpleCollection('brands', 'Brand Management', 'Brand Name');
      case 'categories': return this.tabCategories();
      case 'variants': return this.tabSimpleCollection('variants', 'Variant Management', 'Variant Attribute (e.g. Color)');
      case 'banners': return this.tabBanners();
      case 'popups': return this.tabPopups();
      case 'orders': return this.tabOrders();
      case 'incomplete-orders': return this.tabIncompleteOrders();
      case 'custom-orders': return this.tabCustomOrders();
      case 'customers': return this.tabCustomers();
      case 'reviews': return this.tabReviews();
      case 'reports': return this.tabReports();
      case 'admins': return this.tabSimpleCollection('admins', 'Admin List & Management', 'Admin Name', true);
      case 'workers': return this.tabWorkers();
      case 'work-history': return this.tabWorkHistory();
      case 'site-settings': return this.tabSiteSettings();
      case 'payment-settings': return this.tabPaymentSettings();
      case 'delivery-settings': return this.tabDeliverySettings();
      case 'coupon-settings': return this.tabCoupons();
      case 'profile': return this.tabProfile();
      case 'logs': return this.tabLogs();
      default: return this.tabDashboard();
    }
  },

  tabDashboard() {
    const rev = this.overview.orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const pending = this.overview.orders.filter((o) => o.status === 'Pending').length;
    return `
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="fw-bold mb-0">Smart Digital Dashboard</h4>
        <button class="btn btn-sm nw-btn-orange" onclick="adminPanel.editingProductId=null; adminPanel.render('add-product')"><i class="bi bi-plus-lg me-1"></i>Add Product</button>
      </div>
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${rev}" data-prefix="৳">0</div><div class="small">Total Revenue</div></div></div>
        <div class="col-6 col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${this.overview.orders.length}">0</div><div class="small">Total Orders (${pending} Pending)</div></div></div>
        <div class="col-6 col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${app.data.products.length}">0</div><div class="small">Total Products</div></div></div>
        <div class="col-6 col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${this.overview.customers.length}">0</div><div class="small">Customers</div></div></div>
        <div class="col-6 col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${this.overview.incompleteOrders.length}">0</div><div class="small">Incomplete Orders</div></div></div>
        <div class="col-6 col-md-4"><div class="nw-digital-stat"><div class="stat-num" data-count="${this.overview.workers.length}">0</div><div class="small">Active Workers</div></div></div>
      </div>
      <h6 class="fw-bold mb-2">Recent Orders</h6>
      <div class="table-responsive"><table class="table table-sm align-middle"><thead><tr><th>Order ID</th><th>Customer</th><th>Area</th><th>Total</th><th>Status</th></tr></thead><tbody>
        ${this.overview.orders.slice(0, 6).map((o) => `<tr><td class="fw-bold">${escapeHtml(o.id)}</td><td>${escapeHtml(o.customerName)}</td><td>${escapeHtml(o.deliveryArea)}</td><td>৳${o.total}</td><td><span class="badge bg-success">${escapeHtml(o.status)}</span></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  tabProducts() {
    const all = app.data.products || [];
    const activeCount = all.filter((p) => p.active).length;
    const lowStock = all.filter((p) => Number(p.stock) <= 10).length;
    const dealCount = all.filter((p) => p.isDeal).length;

    let list = [...all];
    if (this.prodFilter.search) {
      const q = this.prodFilter.search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    if (this.prodFilter.category) list = list.filter((p) => p.category === this.prodFilter.category);
    if (this.prodFilter.status === 'active') list = list.filter((p) => p.active);
    if (this.prodFilter.status === 'inactive') list = list.filter((p) => !p.active);

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 class="fw-bold mb-0">Products Management</h5>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-primary" onclick="adminPanel.render('bulk-add')">Bulk CSV</button>
          <button class="btn btn-sm nw-btn-orange" onclick="adminPanel.editingProductId=null; adminPanel.render('add-product')">+ Add Product</button>
        </div>
      </div>

      <!-- Product Digital Counters -->
      <div class="row g-2 mb-3">
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${all.length}">0</div><small>Total Products</small></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${activeCount}">0</div><small>Active Products</small></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${lowStock}">0</div><small>Low Stock (≤10)</small></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${dealCount}">0</div><small>Flash Deals</small></div></div>
      </div>

      <!-- Search & Filters -->
      <div class="row g-2 mb-3 bg-light p-2 rounded-3 border">
        <div class="col-md-5"><input class="form-control form-control-sm" placeholder="Search by Name or SKU..." value="${escapeHtml(this.prodFilter.search)}" oninput="adminPanel.prodFilter.search=this.value; adminPanel.render('products')" /></div>
        <div class="col-md-4"><select class="form-select form-select-sm" onchange="adminPanel.prodFilter.category=this.value; adminPanel.render('products')">
          <option value="">All Categories</option>
          ${(app.data.categories || []).map((c) => `<option ${this.prodFilter.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        </select></div>
        <div class="col-md-3"><select class="form-select form-select-sm" onchange="adminPanel.prodFilter.status=this.value; adminPanel.render('products')">
          <option value="">All Status</option>
          <option value="active" ${this.prodFilter.status === 'active' ? 'selected' : ''}>Active Only</option>
          <option value="inactive" ${this.prodFilter.status === 'inactive' ? 'selected' : ''}>Inactive Only</option>
        </select></div>
      </div>

      <div class="table-responsive"><table class="table table-sm align-middle">
        <thead><tr><th>Product</th><th>SKU</th><th>Type</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${list.map((p) => `
            <tr>
              <td><div class="d-flex align-items-center gap-2"><img src="${p.image}" style="width:38px;height:38px;object-fit:contain;border-radius:8px;" /><div><div class="fw-semibold small">${escapeHtml(p.name)}</div><small class="text-muted">${escapeHtml(p.category)}</small></div></div></td>
              <td><code>${escapeHtml(p.sku)}</code></td>
              <td><span class="badge bg-light text-dark border">${escapeHtml(p.type)}</span></td>
              <td class="fw-bold text-success">৳${p.price}</td>
              <td>${p.stock}</td>
              <td><button class="btn btn-xs ${p.active ? 'btn-success' : 'btn-secondary'}" onclick="adminPanel.toggleProductActive('${p.id}', ${!p.active})">${p.active ? 'Active' : 'Inactive'}</button></td>
              <td>
                <a class="btn btn-xs btn-outline-info" href="/product.html?id=${p.id}" target="_blank" title="View Product Page"><i class="bi bi-eye"></i></a>
                <button class="btn btn-xs btn-outline-primary" onclick="adminPanel.editingProductId='${p.id}'; adminPanel.render('add-product')" title="Edit"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteProduct('${p.id}')" title="Delete"><i class="bi bi-trash"></i></button>
              </td>
            </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">No matching products found.</td></tr>'}
        </tbody>
      </table></div>`;
  },

  async toggleProductActive(id, active) {
    await api.put('admin/products', { id, active });
    await app.refreshBootstrap();
    this.render('products');
  },

  async deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    await api.del('admin/products', { id });
    await app.refreshBootstrap();
    showToast('Product deleted');
    this.render('products');
  },

  tabAddProduct() {
    const p = this.editingProductId ? app.data.products.find((x) => x.id === this.editingProductId) : null;
    const cats = app.data.categories || [];
    const brands = app.data.brands || [];
    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">${p ? 'Edit Product' : 'Smart Add Product'}</h5>
        <button class="btn btn-sm btn-outline-secondary" onclick="adminPanel.render('products')">← Back to List</button>
      </div>
      <div class="alert alert-info small py-2"><i class="bi bi-magic me-1"></i><strong>Smart Auto-Fill:</strong> Type a product name (e.g. "Wireless Headphone", "Smart Watch", "Face Serum", "Coffee Maker", "E-Book") and Category, Sub-Category, Child-Category, Slug, SKU, Description & Specs will auto-fill!</div>
      <form id="admin-prod-form" onsubmit="adminPanel.saveProduct(event)">
        <div class="row g-3">
          <div class="col-md-6"><label class="form-label small fw-bold">Product Name * (Unique)</label><input required name="name" id="ap-name" class="form-control" value="${escapeHtml(p?.name || '')}" oninput="adminPanel.onProductNameInput(this.value)" /></div>
          <div class="col-md-3"><label class="form-label small fw-bold">Product Type</label>
            <select name="type" id="ap-type" class="form-select" onchange="document.getElementById('ap-variants-box').style.display=this.value==='variant'?'block':'none'; document.getElementById('ap-digital-box').style.display=this.value==='digital'?'block':'none';">
              <option value="single" ${p?.type === 'single' ? 'selected' : ''}>Single Product</option>
              <option value="variant" ${p?.type === 'variant' ? 'selected' : ''}>Variant Product</option>
              <option value="digital" ${p?.type === 'digital' ? 'selected' : ''}>Digital Product</option>
            </select></div>
          <div class="col-md-3"><label class="form-label small fw-bold">Brand</label><select name="brand" class="form-select">${brands.map((b) => `<option ${p?.brand === b.name ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')}</select></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Slug</label><input required name="slug" id="ap-slug" class="form-control" value="${escapeHtml(p?.slug || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">SKU * (Unique)</label><div class="input-group"><input required name="sku" id="ap-sku" class="form-control" value="${escapeHtml(p?.sku || generateAutoSku())}" /><button type="button" class="btn btn-outline-secondary" onclick="document.getElementById('ap-sku').value=generateAutoSku()">Auto</button></div></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Category</label><select name="category" id="ap-cat" class="form-select">${cats.map((c) => `<option ${p?.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}</select></div>
          <div class="col-md-6"><label class="form-label small fw-bold">Sub-Category</label><input name="subCategory" id="ap-subcat" class="form-control" value="${escapeHtml(p?.subCategory || '')}" /></div>
          <div class="col-md-6"><label class="form-label small fw-bold">Child-Category</label><input name="childCategory" id="ap-childcat" class="form-control" value="${escapeHtml(p?.childCategory || '')}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Price (৳) *</label><input required type="number" name="price" class="form-control" value="${p?.price || ''}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Old Price (৳)</label><input type="number" name="oldPrice" class="form-control" value="${p?.oldPrice || ''}" /></div>
          <div class="col-md-4"><label class="form-label small fw-bold">Stock Qty</label><input type="number" name="stock" class="form-control" value="${p?.stock ?? 25}" /></div>
          <div class="col-md-8"><label class="form-label small fw-bold">Image URL OR Upload File</label>
            <input name="image" id="ap-img-url" class="form-control mb-2" placeholder="https://..." value="${escapeHtml(p?.image || '')}" oninput="document.getElementById('ap-img-preview').src=this.value" />
            <input type="file" accept="image/*" class="form-control form-control-sm" onchange="adminPanel.handleImageUpload(this)" /></div>
          <div class="col-md-4 text-center"><label class="form-label small fw-bold d-block">Live Preview</label><img id="ap-img-preview" src="${p?.image || '/assets/img/logo.jpg'}" style="height:88px;width:88px;object-fit:contain;border:1px solid #ddd;border-radius:8px;" /></div>
          <div id="ap-digital-box" class="col-12" style="display:${p?.type === 'digital' ? 'block' : 'none'};"><label class="form-label small fw-bold">Digital Download Link</label><input name="digitalUrl" class="form-control" value="${escapeHtml(p?.digitalUrl || '')}" /></div>
          <div id="ap-variants-box" class="col-12" style="display:${p?.type === 'variant' ? 'block' : 'none'};"><label class="form-label small fw-bold">Variants (Label:Price:Stock per line)</label><textarea name="variantsText" class="form-control" rows="3">${(p?.variants || []).map((v) => `${v.label}:${v.price}:${v.stock}`).join('\n')}</textarea></div>
          <div class="col-12"><label class="form-label small fw-bold">Description</label><textarea name="description" id="ap-desc" class="form-control" rows="2">${escapeHtml(p?.description || '')}</textarea></div>
          <div class="col-12"><label class="form-label small fw-bold">Specifications</label><textarea name="specs" id="ap-specs" class="form-control" rows="2">${escapeHtml(p?.specs || '')}</textarea></div>
          <div class="col-12 d-flex gap-4">
            <div class="form-check"><input class="form-check-input" type="checkbox" name="isDeal" id="ap-deal" ${p?.isDeal ? 'checked' : ''}><label class="form-check-label small" for="ap-deal">Deals Of The Day</label></div>
            <div class="form-check"><input class="form-check-input" type="checkbox" name="active" id="ap-active" ${p?.active !== false ? 'checked' : ''}><label class="form-check-label small" for="ap-active">Active</label></div>
          </div>
          <div class="col-12"><button class="btn nw-btn-orange px-4 fw-bold">${p ? 'Update Product' : 'Publish Product'}</button></div>
        </div>
      </form>`;
  },

  onProductNameInput(val) {
    if (this.editingProductId) return;
    document.getElementById('ap-slug').value = generateSlug(val);
    const meta = matchSmartProductMeta(val);
    if (meta) {
      document.getElementById('ap-cat').value = meta.category;
      document.getElementById('ap-subcat').value = meta.subCategory;
      document.getElementById('ap-childcat').value = meta.childCategory;
      document.getElementById('ap-desc').value = meta.description;
      document.getElementById('ap-specs').value = meta.specs;
      document.getElementById('ap-sku').value = generateAutoSku(meta.prefix);
      if (meta.type) document.getElementById('ap-type').value = meta.type;
    }
  },

  handleImageUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      document.getElementById('ap-img-url').value = e.target.result;
      document.getElementById('ap-img-preview').src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  async saveProduct(e) {
    e.preventDefault();
    const f = e.target;
    const variants = (f.variantsText?.value || '').split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const [label, price, stock] = line.split(':');
      return { label: label?.trim(), price: Number(price || f.price.value), stock: Number(stock || 10) };
    });
    const payload = {
      id: this.editingProductId, name: f.name.value.trim(), slug: f.slug.value.trim(), sku: f.sku.value.trim(),
      type: f.type.value, brand: f.brand.value, category: f.category.value, subCategory: f.subCategory.value,
      childCategory: f.childCategory.value, price: Number(f.price.value), oldPrice: Number(f.oldPrice.value || 0),
      stock: Number(f.stock.value || 0), image: f.image.value.trim(), digitalUrl: f.digitalUrl?.value.trim() || '',
      description: f.description.value, specs: f.specs.value, variants, isDeal: f.isDeal.checked, active: f.active.checked
    };
    const res = this.editingProductId ? await api.put('admin/products', payload) : await api.post('admin/products', payload);
    if (res.ok) {
      showToast(this.editingProductId ? 'Product updated!' : 'Product added!');
      this.editingProductId = null;
      await app.refreshBootstrap();
      this.render('products');
    } else showToast(res.error || 'Error saving product', 'danger');
  },

  tabBulkAdd() {
    return `
      <h5 class="fw-bold mb-3">Bulk Add Products (CSV / Google Sheets)</h5>
      <div class="d-flex gap-2 mb-3">
        <input type="file" accept=".csv" class="form-control form-control-sm" style="max-width:300px;" onchange="adminPanel.parseCsvFile(this)" />
        <button class="btn btn-sm btn-outline-success" onclick="adminPanel.downloadSampleCsv()">Download Sample CSV</button>
      </div>
      <textarea id="bulk-csv-text" class="form-control form-control-sm mb-3" rows="5" placeholder="name,sku,category,brand,price,oldPrice,stock,type"></textarea>
      <div class="d-flex gap-2 mb-3">
        <button class="btn btn-sm btn-dark" onclick="adminPanel.previewBulkCsv()">Preview Rows</button>
        <button class="btn btn-sm nw-btn-orange" onclick="adminPanel.submitBulkCsv()">Import Valid Products</button>
      </div>
      <div id="bulk-preview-table"></div>`;
  },

  downloadSampleCsv() {
    const csv = 'name,sku,category,brand,price,oldPrice,stock,type\nBaseus Power Bank 20000mAh,NW-PB-901,Electronics & Gadgets,Oraimo,2200,2600,30,single';
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'nawadir_bulk_template.csv';
    a.click();
  },

  parseCsvFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => { document.getElementById('bulk-csv-text').value = e.target.result; this.previewBulkCsv(); };
    reader.readAsText(file);
  },

  previewBulkCsv() {
    const text = document.getElementById('bulk-csv-text').value.trim();
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return showToast('Include header + 1 row', 'warning');
    const headers = lines[0].split(',').map((h) => h.trim());
    this.bulkRows = lines.slice(1).map((line) => {
      const vals = line.split(',');
      const obj = {};
      headers.forEach((h, i) => obj[h] = (vals[i] || '').trim());
      return obj;
    });
    document.getElementById('bulk-preview-table').innerHTML = `<div class="table-responsive"><table class="table table-sm table-bordered small"><thead><tr><th>Name</th><th>SKU</th><th>Price</th><th>Status</th></tr></thead><tbody>
      ${this.bulkRows.map((r) => {
        const dup = app.data.products.some((x) => x.name.toLowerCase() === (r.name || '').toLowerCase() || x.sku.toLowerCase() === (r.sku || '').toLowerCase());
        return `<tr><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.sku)}</td><td>৳${r.price}</td><td>${dup ? '<span class="badge bg-danger">Duplicate</span>' : '<span class="badge bg-success">Ready</span>'}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  },

  async submitBulkCsv() {
    if (!this.bulkRows.length) this.previewBulkCsv();
    const res = await api.post('admin/products/bulk', { products: this.bulkRows });
    if (res.ok) { showToast(`Imported ${res.added} products`); await app.refreshBootstrap(); this.render('products'); }
  },

  tabSimpleCollection(col, title, placeholder, hasEmail = false) {
    const items = app.data[col] || this.overview[col] || [];
    return `<h5 class="fw-bold mb-3">${title}</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addColItem(event, '${col}')">
        <div class="col-md-5"><input required name="name" class="form-control form-control-sm" placeholder="${placeholder}" /></div>
        ${hasEmail ? `<div class="col-md-4"><input required type="email" name="email" class="form-control form-control-sm" placeholder="Email" /></div>` : ''}
        <div class="col-md-3"><button class="btn btn-sm nw-btn-orange w-100">+ Add</button></div>
      </form>
      <div class="table-responsive"><table class="table table-sm align-middle"><thead><tr><th>Name</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${items.map((it) => `<tr><td>${escapeHtml(it.name)} ${it.email ? `<small class="text-muted">(${escapeHtml(it.email)})</small>` : ''}</td><td><button class="btn btn-xs ${it.active !== false ? 'btn-success' : 'btn-secondary'}" onclick="adminPanel.toggleCol('${col}','${it.id}',${it.active === false})">${it.active !== false ? 'Active' : 'Inactive'}</button></td><td><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('${col}','${it.id}')"><i class="bi bi-trash"></i></button></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  async addColItem(e, col) {
    e.preventDefault();
    const f = e.target;
    const payload = { name: f.name.value };
    if (f.email) payload.email = f.email.value;
    if (f.role) payload.role = f.role.value;
    if (f.branch) payload.branch = f.branch.value;
    await api.post('admin/' + col, payload);
    await app.refreshBootstrap();
    this.render(this.currentTab);
  },

  async toggleCol(col, id, active) {
    await api.put('admin/' + col, { id, active });
    await app.refreshBootstrap();
    this.render(this.currentTab);
  },

  async delCol(col, id) {
    await api.del('admin/' + col, { id });
    await app.refreshBootstrap();
    this.render(this.currentTab);
  },

  tabCategories() {
    const cats = app.data.categories || [];
    return `<h5 class="fw-bold mb-3">Category Management</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addCategory(event)">
        <div class="col-md-3"><input required name="name" class="form-control form-control-sm" placeholder="Category Name" /></div>
        <div class="col-md-4"><input name="sub" class="form-control form-control-sm" placeholder="Sub-categories" /></div>
        <div class="col-md-3"><input name="child" class="form-control form-control-sm" placeholder="Child-categories" /></div>
        <div class="col-md-2"><button class="btn btn-sm nw-btn-orange w-100">+ Add</button></div>
      </form>
      <div class="table-responsive"><table class="table table-sm"><thead><tr><th>Category</th><th>Sub</th><th>Child</th><th>Status</th><th></th></tr></thead><tbody>
        ${cats.map((c) => `<tr><td class="fw-bold">${escapeHtml(c.name)}</td><td class="small">${(c.subCategories || []).join(', ')}</td><td class="small">${(c.childCategories || []).join(', ')}</td><td><button class="btn btn-xs ${c.active ? 'btn-success' : 'btn-secondary'}" onclick="adminPanel.toggleCol('categories','${c.id}',${!c.active})">${c.active ? 'Active' : 'Inactive'}</button></td><td><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('categories','${c.id}')"><i class="bi bi-trash"></i></button></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  async addCategory(e) {
    e.preventDefault();
    const f = e.target;
    await api.post('admin/categories', { name: f.name.value, subCategories: f.sub.value.split(',').map((s) => s.trim()).filter(Boolean), childCategories: f.child.value.split(',').map((s) => s.trim()).filter(Boolean), icon: 'bi-tag' });
    await app.refreshBootstrap();
    this.render('categories');
  },

  tabBanners() {
    const list = app.data.banners || [];
    return `<h5 class="fw-bold mb-3">Banner Management</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addBanner(event)">
        <div class="col-md-4"><input required name="title" class="form-control form-control-sm" placeholder="Banner Headline" /></div>
        <div class="col-md-4"><input name="subtitle" class="form-control form-control-sm" placeholder="Subtitle" /></div>
        <div class="col-md-2"><input name="cta" class="form-control form-control-sm" value="Shop Now" /></div>
        <div class="col-md-2"><button class="btn btn-sm nw-btn-orange w-100">+ Add</button></div>
      </form>
      ${list.map((b) => `<div class="border rounded-3 p-2 mb-2 d-flex justify-content-between align-items-center"><div><strong>${escapeHtml(b.title)}</strong><br/><small class="text-muted">${escapeHtml(b.subtitle)}</small></div><div><button class="btn btn-xs ${b.active ? 'btn-success' : 'btn-secondary'} me-1" onclick="adminPanel.toggleCol('banners','${b.id}',${!b.active})">${b.active ? 'Active' : 'Hidden'}</button><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('banners','${b.id}')"><i class="bi bi-trash"></i></button></div></div>`).join('')}`;
  },

  async addBanner(e) {
    e.preventDefault();
    const f = e.target;
    await api.post('admin/banners', { title: f.title.value, subtitle: f.subtitle.value, cta: f.cta.value, link: 'products', bg: 'linear-gradient(135deg,#0D7A3E,#064E3B)' });
    await app.refreshBootstrap();
    this.render('banners');
  },

  tabPopups() {
    const list = app.data.popups || [];
    return `<h5 class="fw-bold mb-3">Popup Management</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addPopup(event)">
        <div class="col-md-4"><input required name="title" class="form-control form-control-sm" placeholder="Popup Title" /></div>
        <div class="col-md-4"><input required name="body" class="form-control form-control-sm" placeholder="Offer Text" /></div>
        <div class="col-md-2"><input name="code" class="form-control form-control-sm" placeholder="Code" /></div>
        <div class="col-md-2"><button class="btn btn-sm nw-btn-orange w-100">+ Add</button></div>
      </form>
      ${list.map((p) => `<div class="border rounded-3 p-2 mb-2 d-flex justify-content-between align-items-center"><div><strong>${escapeHtml(p.title)}</strong> — <small>${escapeHtml(p.body)}</small></div><div><button class="btn btn-xs ${p.active ? 'btn-success' : 'btn-secondary'} me-1" onclick="adminPanel.toggleCol('popups','${p.id}',${!p.active})">${p.active ? 'Active' : 'Off'}</button><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('popups','${p.id}')"><i class="bi bi-trash"></i></button></div></div>`).join('')}`;
  },

  async addPopup(e) {
    e.preventDefault();
    const f = e.target;
    await api.post('admin/popups', { title: f.title.value, body: f.body.value, code: f.code.value, ctaText: 'Shop Now' });
    await app.refreshBootstrap();
    this.render('popups');
  },

  tabOrders() {
    const all = this.overview.orders || [];
    const pending = all.filter((o) => o.status === 'Pending').length;
    const delivered = all.filter((o) => o.status === 'Delivered').length;
    const rev = all.reduce((s, o) => s + Number(o.total || 0), 0);
    const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    let list = [...all];
    if (this.orderFilter.search) {
      const q = this.orderFilter.search.toLowerCase();
      list = list.filter((o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || (o.phone || '').includes(q));
    }
    if (this.orderFilter.status) list = list.filter((o) => o.status === this.orderFilter.status);
    if (this.orderFilter.payment) list = list.filter((o) => o.paymentMethod === this.orderFilter.payment);

    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">Order List Management</h5>
        <a href="/checkout.html" class="btn btn-sm nw-btn-orange">+ Create Order</a>
      </div>

      <!-- Order Digital Counters -->
      <div class="row g-2 mb-3">
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${all.length}">0</div><small>Total Orders</small></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${pending}">0</div><small>Pending Orders</small></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${delivered}">0</div><small>Delivered</small></div></div>
        <div class="col-6 col-md-3"><div class="nw-digital-stat p-3"><div class="stat-num fs-4" data-count="${rev}" data-prefix="৳">0</div><small>Order Volume</small></div></div>
      </div>

      <!-- Search & Filters -->
      <div class="row g-2 mb-3 bg-light p-2 rounded-3 border">
        <div class="col-md-5"><input class="form-control form-control-sm" placeholder="Search Order ID, Customer, Phone..." value="${escapeHtml(this.orderFilter.search)}" oninput="adminPanel.orderFilter.search=this.value; adminPanel.render('orders')" /></div>
        <div class="col-md-4"><select class="form-select form-select-sm" onchange="adminPanel.orderFilter.status=this.value; adminPanel.render('orders')">
          <option value="">All Statuses</option>
          ${statuses.map((s) => `<option ${this.orderFilter.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select></div>
        <div class="col-md-3"><select class="form-select form-select-sm" onchange="adminPanel.orderFilter.payment=this.value; adminPanel.render('orders')">
          <option value="">All Payments</option>
          ${(app.data.paymentMethods || []).map((pm) => `<option ${this.orderFilter.payment === pm.name ? 'selected' : ''}>${escapeHtml(pm.name)}</option>`).join('')}
        </select></div>
      </div>

      <div class="table-responsive"><table class="table table-sm align-middle">
        <thead><tr><th>Order ID</th><th>Customer</th><th>Payment</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${list.map((o) => `
            <tr>
              <td class="fw-bold">${escapeHtml(o.id)}</td>
              <td>${escapeHtml(o.customerName)}<br/><small class="text-muted">${escapeHtml(o.phone)}</small></td>
              <td><small>${escapeHtml(o.paymentMethod)}</small><br/><span class="badge bg-light text-dark border">${escapeHtml(o.paymentStatus)}</span></td>
              <td class="fw-bold text-success">৳${o.total}</td>
              <td><select class="form-select form-select-sm" onchange="adminPanel.updateOrderStatus('${o.id}', this.value)">${statuses.map((s) => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
              <td>
                <a href="/print.html?order=${encodeURIComponent(o.id)}" class="btn btn-xs btn-outline-dark" title="Print"><i class="bi bi-printer"></i></a>
                <button class="btn btn-xs btn-outline-danger" onclick="adminPanel.deleteOrder('${o.id}')" title="Delete"><i class="bi bi-trash"></i></button>
              </td>
            </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No orders match your filter.</td></tr>'}
        </tbody>
      </table></div>`;
  },

  async updateOrderStatus(id, status) {
    await api.put('admin/orders', { id, status });
    showToast(`Order ${id} updated to ${status}`);
  },

  async deleteOrder(id) {
    if (!confirm('Delete order?')) return;
    await api.del('admin/orders', { id });
    this.render('orders');
  },

  tabIncompleteOrders() {
    return `<h5 class="fw-bold mb-3">Incomplete Orders</h5>
      <div class="table-responsive"><table class="table table-sm"><thead><tr><th>ID</th><th>Customer</th><th>Phone</th><th>Area</th><th>Action</th></tr></thead><tbody>
        ${this.overview.incompleteOrders.map((o) => `<tr><td>${escapeHtml(o.id)}</td><td>${escapeHtml(o.customerName)}</td><td>${escapeHtml(o.phone)}</td><td>${escapeHtml(o.deliveryArea)}</td><td><button class="btn btn-xs btn-outline-danger" onclick="api.del('admin/incompleteOrders',{id:'${o.id}'}).then(()=>adminPanel.render('incomplete-orders'))"><i class="bi bi-trash"></i></button></td></tr>`).join('') || '<tr><td colspan="5" class="text-muted">No incomplete orders.</td></tr>'}
      </tbody></table></div>`;
  },

  tabCustomOrders() {
    return `<h5 class="fw-bold mb-3">Custom Orders & Inquiries</h5>
      ${this.overview.customOrders.map((c) => `
        <div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center">
          <div><strong>${escapeHtml(c.customerName)}</strong> (${escapeHtml(c.phone)})<p class="small text-muted mb-0">${escapeHtml(c.details)}</p></div>
          <div class="d-flex gap-2">
            <select class="form-select form-select-sm" onchange="api.put('admin/customOrders',{id:'${c.id}',status:this.value}).then(()=>showToast('Updated'))">
              <option ${c.status === 'Pending' ? 'selected' : ''}>Pending</option><option ${c.status === 'Quoted' ? 'selected' : ''}>Quoted</option><option ${c.status === 'Completed' ? 'selected' : ''}>Completed</option>
            </select>
            <button class="btn btn-xs btn-outline-danger" onclick="api.del('admin/customOrders',{id:'${c.id}'}).then(()=>adminPanel.render('custom-orders'))"><i class="bi bi-trash"></i></button>
          </div>
        </div>`).join('') || '<p class="text-muted">No custom orders yet.</p>'}`;
  },

  tabCustomers() {
    return `<h5 class="fw-bold mb-3">Customers List</h5>
      <div class="table-responsive"><table class="table table-sm"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th></th></tr></thead><tbody>
        ${this.overview.customers.map((c) => `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.email)}</td><td>${escapeHtml(c.phone)}</td><td><button class="btn btn-xs ${c.active ? 'btn-success' : 'btn-danger'}" onclick="api.put('admin/customers',{id:'${c.id}',active:${!c.active}}).then(()=>adminPanel.render('customers'))">${c.active ? 'Active' : 'Blocked'}</button></td><td><button class="btn btn-xs btn-outline-danger" onclick="api.del('admin/customers',{id:'${c.id}'}).then(()=>adminPanel.render('customers'))"><i class="bi bi-trash"></i></button></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  tabReviews() {
    return `<h5 class="fw-bold mb-3">Customer Reviews</h5>
      ${this.overview.reviews.map((r) => `
        <div class="border rounded-3 p-2 mb-2 d-flex justify-content-between align-items-center">
          <div><strong>${escapeHtml(r.author)}</strong> (${r.rating}★) on <em>${escapeHtml(r.productName)}</em><br/><small>${escapeHtml(r.comment)}</small></div>
          <div><button class="btn btn-xs ${r.approved ? 'btn-success' : 'btn-warning'} me-1" onclick="api.put('admin/reviews',{id:'${r.id}',approved:${!r.approved}}).then(()=>adminPanel.render('reviews'))">${r.approved ? 'Approved' : 'Hidden'}</button><button class="btn btn-xs btn-outline-danger" onclick="api.del('admin/reviews',{id:'${r.id}'}).then(()=>adminPanel.render('reviews'))"><i class="bi bi-trash"></i></button></div>
        </div>`).join('')}`;
  },

  tabReports() {
    const now = Date.now();
    const msMap = { daily: 86400000, weekly: 86400000 * 7, monthly: 86400000 * 30, yearly: 86400000 * 365 };
    const filtered = this.overview.orders.filter((o) => new Date(o.createdAt).getTime() >= (now - (msMap[this.reportPeriod] || 86400000)));
    const rev = filtered.reduce((s, o) => s + Number(o.total || 0), 0);
    return `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">Report Center</h5>
        <div class="btn-group btn-group-sm">${['daily', 'weekly', 'monthly', 'yearly'].map((p) => `<button class="btn ${this.reportPeriod === p ? 'btn-success' : 'btn-outline-success'}" onclick="adminPanel.reportPeriod='${p}'; adminPanel.render('reports')">${p.toUpperCase()}</button>`).join('')}</div>
      </div>
      <div class="row g-3 mb-3">
        <div class="col-md-4"><div class="p-3 bg-light rounded-3 border"><h6>Orders (${this.reportPeriod})</h6><h3 class="fw-bold text-success">${filtered.length}</h3></div></div>
        <div class="col-md-4"><div class="p-3 bg-light rounded-3 border"><h6>Revenue (${this.reportPeriod})</h6><h3 class="fw-bold text-primary">৳${rev.toLocaleString()}</h3></div></div>
        <div class="col-md-4"><div class="p-3 bg-light rounded-3 border"><h6>Avg Order</h6><h3 class="fw-bold text-dark">৳${filtered.length ? Math.round(rev / filtered.length) : 0}</h3></div></div>
      </div>
      <button class="btn btn-sm btn-dark" onclick="window.print()"><i class="bi bi-printer me-1"></i>Print Report</button>`;
  },

  tabWorkers() {
    const list = this.overview.workers || [];
    return `<h5 class="fw-bold mb-3">Worker List & Management</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addColItem(event, 'workers')">
        <div class="col-md-3"><input required name="name" class="form-control form-control-sm" placeholder="Worker Name" /></div>
        <div class="col-md-3"><input required name="role" class="form-control form-control-sm" placeholder="Role" /></div>
        <div class="col-md-3"><input required name="branch" class="form-control form-control-sm" placeholder="Branch" /></div>
        <div class="col-md-3"><button class="btn btn-sm nw-btn-orange w-100">+ Add Worker</button></div>
      </form>
      <div class="table-responsive"><table class="table table-sm"><thead><tr><th>Name</th><th>Role</th><th>Branch</th><th>Status</th><th></th></tr></thead><tbody>
        ${list.map((w) => `<tr><td>${escapeHtml(w.name)}</td><td>${escapeHtml(w.role)}</td><td>${escapeHtml(w.branch)}</td><td><button class="btn btn-xs ${w.active ? 'btn-success' : 'btn-secondary'}" onclick="adminPanel.toggleCol('workers','${w.id}',${!w.active})">${w.active ? 'Active' : 'Inactive'}</button></td><td><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('workers','${w.id}')"><i class="bi bi-trash"></i></button></td></tr>`).join('')}
      </tbody></table></div>`;
  },

  tabWorkHistory() {
    const list = this.overview.workHistory || [];
    return `<h5 class="fw-bold mb-3">Worker Work History</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addWorkLog(event)">
        <div class="col-md-3"><input required name="workerName" class="form-control form-control-sm" placeholder="Worker Name" /></div>
        <div class="col-md-5"><input required name="task" class="form-control form-control-sm" placeholder="Task Description" /></div>
        <div class="col-md-2"><input name="branch" class="form-control form-control-sm" placeholder="Branch" /></div>
        <div class="col-md-2"><button class="btn btn-sm nw-btn-orange w-100">+ Log</button></div>
      </form>
      ${list.map((wh) => `<div class="border rounded-3 p-2 mb-2 d-flex justify-content-between align-items-center small"><div><strong>${escapeHtml(wh.workerName)}</strong> (${escapeHtml(wh.branch)}) — ${escapeHtml(wh.task)}</div><span class="badge bg-success">${escapeHtml(wh.status)}</span></div>`).join('')}`;
  },

  async addWorkLog(e) {
    e.preventDefault();
    const f = e.target;
    await api.post('admin/workHistory', { workerName: f.workerName.value, task: f.task.value, branch: f.branch.value, status: 'Completed', timestamp: new Date().toISOString() });
    this.render('work-history');
  },

  tabSiteSettings() {
    const s = app.data.siteSettings || {};
    return `<h5 class="fw-bold mb-3">Site Settings</h5>
      <form onsubmit="adminPanel.saveSiteSettings(event)"><div class="row g-3">
        <div class="col-md-6"><label class="form-label small fw-bold">Website Name</label><input name="name" class="form-control" value="${escapeHtml(s.name)}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">Slogan</label><input name="slogan" class="form-control" value="${escapeHtml(s.slogan)}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">WhatsApp 1</label><input name="whatsapp1" class="form-control" value="${escapeHtml(s.whatsapp1)}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">WhatsApp 2</label><input name="whatsapp2" class="form-control" value="${escapeHtml(s.whatsapp2)}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">Branch 1</label><input name="branch1" class="form-control" value="${escapeHtml(s.branch1)}" /></div>
        <div class="col-md-6"><label class="form-label small fw-bold">Branch 2</label><input name="branch2" class="form-control" value="${escapeHtml(s.branch2)}" /></div>
        <div class="col-12"><button class="btn nw-btn-orange px-4">Save Site Settings</button></div>
      </div></form>`;
  },

  async saveSiteSettings(e) {
    e.preventDefault();
    const f = e.target;
    await api.put('admin/settings', { name: f.name.value, slogan: f.slogan.value, whatsapp1: f.whatsapp1.value, whatsapp2: f.whatsapp2.value, branch1: f.branch1.value, branch2: f.branch2.value });
    await app.refreshBootstrap();
    showToast('Site settings saved to Cloudflare Storage!');
  },

  tabPaymentSettings() {
    return `<h5 class="fw-bold mb-3">Payment Method Management</h5>
      ${(app.data.paymentMethods || []).map((m) => `<div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center"><div><strong>${escapeHtml(m.name)}</strong><br/><small class="text-muted">${escapeHtml(m.details)}</small></div><button class="btn btn-sm ${m.active ? 'btn-success' : 'btn-secondary'}" onclick="adminPanel.toggleCol('paymentMethods','${m.id}',${!m.active})">${m.active ? 'Active' : 'Disabled'}</button></div>`).join('')}`;
  },

  tabDeliverySettings() {
    return `<h5 class="fw-bold mb-3">Delivery Area & Fee Management</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addDeliveryArea(event)">
        <div class="col-md-5"><input required name="name" class="form-control form-control-sm" placeholder="Area Name" /></div>
        <div class="col-md-4"><input required type="number" name="fee" class="form-control form-control-sm" placeholder="Fee (৳)" /></div>
        <div class="col-md-3"><button class="btn btn-sm nw-btn-orange w-100">+ Add Area</button></div>
      </form>
      ${(app.data.deliveryAreas || []).map((d) => `<div class="border rounded-3 p-2 mb-2 d-flex justify-content-between align-items-center"><div><strong>${escapeHtml(d.name)}</strong> — ৳${d.fee}</div><div><button class="btn btn-xs ${d.active ? 'btn-success' : 'btn-secondary'} me-1" onclick="adminPanel.toggleCol('deliveryAreas','${d.id}',${!d.active})">${d.active ? 'Active' : 'Off'}</button><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('deliveryAreas','${d.id}')"><i class="bi bi-trash"></i></button></div></div>`).join('')}`;
  },

  async addDeliveryArea(e) {
    e.preventDefault();
    const f = e.target;
    await api.post('admin/deliveryAreas', { name: f.name.value, fee: Number(f.fee.value) });
    await app.refreshBootstrap();
    this.render('delivery-settings');
  },

  tabCoupons() {
    return `<h5 class="fw-bold mb-3">Offer & Coupon Management</h5>
      <form class="row g-2 mb-3" onsubmit="adminPanel.addCoupon(event)">
        <div class="col-md-3"><input required name="code" class="form-control form-control-sm" placeholder="Code" /></div>
        <div class="col-md-3"><select name="type" class="form-select form-select-sm"><option value="percent">Percent (%)</option><option value="fixed">Fixed (৳)</option></select></div>
        <div class="col-md-2"><input required type="number" name="value" class="form-control form-control-sm" placeholder="Value" /></div>
        <div class="col-md-2"><input required type="number" name="minOrder" class="form-control form-control-sm" placeholder="Min ৳" /></div>
        <div class="col-md-2"><button class="btn btn-sm nw-btn-orange w-100">+ Add</button></div>
      </form>
      ${(app.data.vouchers || []).map((v) => `<div class="border rounded-3 p-2 mb-2 d-flex justify-content-between align-items-center"><div><strong>${escapeHtml(v.code)}</strong> (${v.type === 'percent' ? v.value + '%' : '৳' + v.value}) • Min ৳${v.minOrder}</div><div><button class="btn btn-xs ${v.active ? 'btn-success' : 'btn-secondary'} me-1" onclick="adminPanel.toggleCol('vouchers','${v.id}',${!v.active})">${v.active ? 'Active' : 'Off'}</button><button class="btn btn-xs btn-outline-danger" onclick="adminPanel.delCol('vouchers','${v.id}')"><i class="bi bi-trash"></i></button></div></div>`).join('')}`;
  },

  async addCoupon(e) {
    e.preventDefault();
    const f = e.target;
    await api.post('admin/vouchers', { code: f.code.value.toUpperCase(), type: f.type.value, value: Number(f.value.value), minOrder: Number(f.minOrder.value), expires: '2027-12-31', title: f.code.value.toUpperCase() + ' Offer' });
    await app.refreshBootstrap();
    this.render('coupon-settings');
  },

  tabProfile() {
    return `<h5 class="fw-bold mb-3">Admin Profile</h5>
      <p class="small text-muted">Logged in as <strong>${escapeHtml(app.data.admin.email)}</strong> (${escapeHtml(app.data.admin.role)}).</p>
      <div class="alert alert-info small">Admin credentials are configured in <code>.env</code>, <code>.dev.vars</code>, and <code>wrangler.toml</code>.</div>`;
  },

  tabLogs() {
    return `<div class="d-flex justify-content-between align-items-center mb-3"><h5 class="fw-bold mb-0">System Audit Logs</h5><button class="btn btn-sm btn-outline-danger" onclick="api.del('admin/logs').then(()=>adminPanel.render('logs'))">Clear Logs</button></div>
      <div style="max-height:420px; overflow-y:auto;">${this.overview.logs.map((l) => `<div class="border-bottom py-1 small"><span class="text-muted">${new Date(l.time).toLocaleString()}</span> • <strong>${escapeHtml(l.actor)}</strong>: ${escapeHtml(l.action)}</div>`).join('') || '<p class="text-muted">No logs.</p>'}</div>`;
  }
};
