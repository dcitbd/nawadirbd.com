/**
 * NAWADIR BD - API Client & UI Helpers
 */
const api = {
  async request(endpoint, method = 'GET', body = null) {
    let url = '/api/' + endpoint.replace(/^\/+/, '');
    if (String(method).toUpperCase() === 'GET') {
      const sep = url.includes('?') ? '&' : '?';
      url += `${sep}_t=${Date.now()}`;
    }
    const opts = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      },
      credentials: 'same-origin',
      cache: 'no-store'
    };
    if (body !== null) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
    if (!res.ok && data.ok !== false) data.ok = false;
    return data;
  },

  get(ep) { return this.request(ep, 'GET'); },
  post(ep, body) { return this.request(ep, 'POST', body); },
  put(ep, body) { return this.request(ep, 'PUT', body); },
  del(ep, body) { return this.request(ep, 'DELETE', body); }
};

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const isBad = type === 'danger' || type === 'error';
  const bg = isBad ? 'nw-toast-danger bg-danger' : 'nw-toast-success bg-success';
  const icon = isBad ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill';
  const id = 'toast_' + Date.now() + '_' + Math.floor(Math.random() * 100);
  const html = `
    <div id="${id}" class="toast align-items-center text-white ${bg} border-0 shadow" role="alert">
      <div class="d-flex">
        <div class="toast-body fw-semibold d-flex align-items-center gap-2"><i class="bi ${icon}"></i><span>${escapeHtml(message)}</span></div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>`;
  container.insertAdjacentHTML('beforeend', html);
  const el = document.getElementById(id);
  const t = new bootstrap.Toast(el, { delay: 3200 });
  t.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function animateDigitalCounters() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.getAttribute('data-count')) || 0;
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 24));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = prefix + current.toLocaleString() + suffix;
    }, 24);
  });
}

function hideSmartLoader() {
  const loader = document.getElementById('smart-loader');
  if (loader) loader.classList.add('hidden');
  try { sessionStorage.setItem('nw_loader_shown', '1'); } catch (_) {}
}

function showSmartLoader() {
  let alreadyShown = false;
  try { alreadyShown = sessionStorage.getItem('nw_loader_shown') === '1'; } catch (_) {}
  if (alreadyShown) return;
  const loader = document.getElementById('smart-loader');
  if (loader) loader.classList.remove('hidden');
}

function buildWhatsAppBuyUrl(product, settings) {
  const rawPhone = (settings && (settings.whatsapp1 || (settings.socialLinks && settings.socialLinks.whatsapp))) || '+8801794053799';
  const phone = String(rawPhone).replace(/\D/g, '') || '8801794053799';
  const prodUrl = `${window.location.origin}/product.html?id=${encodeURIComponent(product.id || product.slug || '')}`;
  const msg = `আসসালামু আলাইকুম, আমি এই পণ্যটি অর্ডার করতে চাই:\nপণ্য: ${product.name || ''}\nদাম: ৳${product.price || 0}\nলিংক: ${prodUrl}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
