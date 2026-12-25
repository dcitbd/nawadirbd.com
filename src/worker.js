/**
 * NAWADIR BD - Cloudflare Pages Functions Backend API
 * Zero .json files. Uses Cloudflare KV (NAWADIR_KV), Cloudflare D1 (NAWADIR_DB),
 * or zero-config Cloudflare Edge Cache (caches.default) automatically.
 */

const STORE_KEY = 'nawadir_bd_state_v1';
const CACHE_ORIGIN = 'https://nawadir-bd-internal-store.pages.dev';


async function sendEmailNotification(toEmail, subject, htmlContent, env, replyTo = '') {
  if (!toEmail) return { sent: false, reason: 'No recipient email' };
  const fromEmail = (env && env.FROM_EMAIL) ? env.FROM_EMAIL : 'abdullahsaymon2@gmail.com';
  const fromName = (env && env.SITE_NAME) ? env.SITE_NAME : 'NAWADIR BD';
  const plainText = String(htmlContent || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  // 1. Free Google Apps Script Gmail Webhook (sends directly from abdullahsaymon2@gmail.com)
  if (env && env.GMAIL_WEBHOOK_URL) {
    try {
      const res = await fetch(env.GMAIL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: toEmail, subject, html: htmlContent, text: plainText, fromName, replyTo: replyTo || fromEmail })
      });
      if (res.ok) {
        const j = await res.json().catch(() => ({ ok: true }));
        if (j && j.ok !== false) return { sent: true, status: res.status, provider: 'gmail-apps-script' };
      }
    } catch (_) {}
  }

  // 2. Resend API
  if (env && env.RESEND_API_KEY) {
    try {
      const payload = { from: `${fromName} <${fromEmail}>`, to: [toEmail], subject, html: htmlContent };
      if (replyTo) payload.reply_to = replyTo;
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return { sent: true, status: res.status, provider: 'resend' };
    } catch (_) {}
  }

  // 3. Brevo API
  if (env && env.BREVO_API_KEY) {
    try {
      const payload = { sender: { name: fromName, email: fromEmail }, to: [{ email: toEmail }], subject, htmlContent };
      if (replyTo) payload.replyTo = { email: replyTo };
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return { sent: true, status: res.status, provider: 'brevo' };
    } catch (_) {}
  }

  // 4. MailChannels API (requires API key)
  if (env && env.MAILCHANNELS_API_KEY) {
    try {
      const pers = { to: [{ email: toEmail }] };
      const bodyObj = {
        personalizations: [pers],
        from: { email: fromEmail, name: fromName },
        subject,
        content: [{ type: 'text/html', value: htmlContent }]
      };
      if (replyTo) bodyObj.reply_to = { email: replyTo };
      const res = await fetch('https://api.mailchannels.net/tx/v1/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-Api-Key': env.MAILCHANNELS_API_KEY },
        body: JSON.stringify(bodyObj)
      });
      if (res.ok) return { sent: true, status: res.status, provider: 'mailchannels' };
    } catch (_) {}
  }

  return { sent: false, reason: 'No active email provider configured (set GMAIL_WEBHOOK_URL, RESEND_API_KEY, BREVO_API_KEY, or MAILCHANNELS_API_KEY).' };
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880') && digits.length >= 13) return '0' + digits.slice(3);
  if (digits.length === 10 && digits.startsWith('1')) return '0' + digits;
  return digits;
}

function svgThumb(title, bg1, bg2, iconText) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="400" height="400" rx="28" fill="url(#g)"/>
    <circle cx="200" cy="165" r="82" fill="rgba(255,255,255,0.18)"/>
    <text x="200" y="185" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="700" fill="#ffffff" text-anchor="middle">${iconText}</text>
    <text x="200" y="305" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#ffffff" text-anchor="middle">${title.replace(/&/g, '&amp;').slice(0, 26)}</text>
    <text x="200" y="338" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="rgba(255,255,255,0.85)" text-anchor="middle">NAWADIR BD</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function getInitialSeedState(env) {
  const adminEmail = (env && env.ADMIN_EMAIL) ? env.ADMIN_EMAIL : 'abdullahsaymon2@gmail.com';
  return {
    siteSettings: {
      name: 'NAWADIR BD',
      slogan: 'Your Trusted Destination for Quality Products.',
      socialLinks: {
        facebookPage: '',
        youtube: '',
        instagram: '',
        tiktok: '',
        telegram: '',
        whatsapp: '',
        facebookGroup: '',
        twitter: '',
        linkedin: '',
        messenger: '',
        pinterest: ''
      },
      whatsapp1: '+8801794053799',
      whatsapp2: '+8801928899572',
      email: 'abdullahsaymon2@gmail.com',
      branch1: 'Paduar Bazar, Cumilla, Bangladesh',
      branch2: 'Gulistan, Dhaka, Bangladesh',
      mailNotifications: true,
      currency: '৳',
      dealEndTime: new Date(Date.now() + 4 * 86400000 + 13 * 3600000).toISOString()
    },
    paymentMethods: [
      { id: 'pm_cod', name: 'Cash On Delivery', type: 'cod', active: true, details: 'Pay cash upon delivery at your doorstep.' },
      { id: 'pm_bkash', name: 'Bkash', type: 'mobile', active: true, numbers: ['01794053799', '01928899572'], details: 'Send Money / Payment to 01794053799 or 01928899572 and enter Transaction ID.' },
      { id: 'pm_nagad', name: 'Nagad', type: 'mobile', active: true, numbers: ['01794053799'], details: 'Send Money / Payment to 01794053799 and enter Transaction ID.' },
      { id: 'pm_rocket', name: 'Rocket', type: 'mobile', active: true, numbers: ['01794053799'], details: 'Send Money to 01794053799 and enter Transaction ID.' },
      { id: 'pm_bank1', name: 'Prime Bank PLC', type: 'bank', active: true, accountName: 'MD. SAIMON HASAN', accountNumber: '2901227012321', bankName: 'Prime Bank PLC', branchName: 'Dhaka Head Office', routingNumber: '170272689', details: 'Bank: Prime Bank PLC | A/C: 2901227012321 | Name: MD. SAIMON HASAN | Branch: Dhaka Head Office | Routing: 170272689' },
      { id: 'pm_bank2', name: 'Dutch Bangla Ltd (Agent Banking)', type: 'bank', active: true, accountName: 'Ashraful islam ashik', accountNumber: '7017336381207', bankName: 'Dutch Bangla Ltd', branchName: 'Agent Banking', routingNumber: '', details: 'Bank: Dutch Bangla Ltd | A/C: 7017336381207 | Name: Ashraful islam ashik | Branch: Agent Banking' }
    ],
    deliveryAreas: [
      { id: 'del_cumilla', name: 'In Cumilla', fee: 90, active: true, eta: '24 Hours' },
      { id: 'del_dhaka', name: 'In Dhaka', fee: 90, active: true, eta: '24-48 Hours' },
      { id: 'del_bd', name: 'Whole Bangladesh', fee: 120, active: true, eta: '2-4 Days' }
    ],
    categories: [
      { id: 'cat_1', name: 'Electronics & Gadgets', subCategories: ['Audio & Headphones', 'Smart Watches', 'Smartphones', 'Laptops & PC'], childCategories: ['Wireless Headphones', 'Gaming Headsets', 'AMOLED Watch', 'Power Bank'], icon: 'bi-headphones', active: true },
      { id: 'cat_2', name: "Men's Grooming", subCategories: ['Skincare', 'Fragrances', 'Beard Care'], childCategories: ['Face Serum', 'Perfume', 'Trimmer'], icon: 'bi-stars', active: true },
      { id: 'cat_3', name: "Women's Beauty", subCategories: ['Makeup', 'Skincare', 'Hair Care'], childCategories: ['Lipstick & Gloss', 'Moisturizer', 'Hair Serum'], icon: 'bi-gem', active: true },
      { id: 'cat_4', name: 'Home & Outdoor', subCategories: ['Kitchen Appliances', 'Furniture', 'Lighting'], childCategories: ['Coffee Maker', 'Blender', 'Soft Chair'], icon: 'bi-house-heart', active: true },
      { id: 'cat_5', name: 'Digital Products', subCategories: ['Software & Keys', 'E-Books & Courses'], childCategories: ['License Key', 'PDF Guide'], icon: 'bi-cloud-arrow-down', active: true }
    ],
    brands: [
      { id: 'br_1', name: 'Oraimo', active: true },
      { id: 'br_2', name: 'Marshall', active: true },
      { id: 'br_3', name: 'Samsung', active: true },
      { id: 'br_4', name: 'The Ordinary', active: true },
      { id: 'br_5', name: 'Philips', active: true },
      { id: 'br_6', name: 'Xiaomi', active: true },
      { id: 'br_7', name: 'Nawadir Signature', active: true }
    ],
    variants: [
      { id: 'var_color', name: 'Color', values: ['Matte Black', 'Olive Green', 'Royal Blue', 'Desert Gold', 'Classic White'], active: true },
      { id: 'var_size', name: 'Size', values: ['S', 'M', 'L', 'XL', 'Standard'], active: true },
      { id: 'var_storage', name: 'Storage', values: ['64GB', '128GB', '256GB', '512GB'], active: true }
    ],
    products: [
      {
        id: 'prod_1', name: 'Major IV Wireless Headphone', slug: 'major-iv-wireless-headphone', sku: 'NW-HD-1001',
        type: 'variant', category: 'Electronics & Gadgets', subCategory: 'Audio & Headphones', childCategory: 'Wireless Headphones',
        brand: 'Marshall', price: 3450, oldPrice: 4500, stock: 38, rating: 4.9, reviewsCount: 42, isDeal: true, isFeatured: true, active: true,
        image: svgThumb('Major IV Headphone', '#0D7A3E', '#064E3B', '🎧'),
        images: [svgThumb('Major IV Front', '#0D7A3E', '#064E3B', '🎧'), svgThumb('Major IV Side', '#1E293B', '#0F172A', '🎵'), svgThumb('Major IV Box', '#FF6B00', '#C2410C', '📦')],
        description: 'Signature wireless Bluetooth 5.0 headphone with 80+ hours playtime, ergonomic ear cushions, and fast USB-C charging.',
        specs: 'Driver: 40mm Dynamic | Battery: 80 Hours | Bluetooth: 5.0 | Charging: USB-C & Wireless',
        variants: [
          { label: 'Matte Black', price: 3450, stock: 18 },
          { label: 'Olive Green', price: 3550, stock: 12 },
          { label: 'Royal Blue', price: 3600, stock: 8 }
        ]
      },
      {
        id: 'prod_2', name: "Men's Grooming Serum Kit", slug: 'mens-grooming-serum-kit', sku: 'NW-GR-1002',
        type: 'single', category: "Men's Grooming", subCategory: 'Skincare', childCategory: 'Face Serum',
        brand: 'The Ordinary', price: 1850, oldPrice: 2400, stock: 54, rating: 4.8, reviewsCount: 31, isDeal: true, isFeatured: true, active: true,
        image: svgThumb("Men's Grooming Kit", '#1E293B', '#0F172A', '🧴'),
        images: [svgThumb("Men's Grooming Kit", '#1E293B', '#0F172A', '🧴'), svgThumb('Serum Close-up', '#0D7A3E', '#064E3B', '✨')],
        description: 'Complete daily niacinamide & hyaluronic skincare set formulated for clear, hydrated, oil-balanced skin.',
        specs: 'Volume: 30ml x 2 | Skin Type: All Skin Types | Origin: Imported | Shelf Life: 24 Months',
        variants: []
      },
      {
        id: 'prod_3', name: 'Amoled Smart Watch Pro', slug: 'amoled-smart-watch-pro', sku: 'NW-SW-1003',
        type: 'variant', category: 'Electronics & Gadgets', subCategory: 'Smart Watches', childCategory: 'AMOLED Watch',
        brand: 'Oraimo', price: 2890, oldPrice: 3600, stock: 25, rating: 4.7, reviewsCount: 28, isDeal: true, isFeatured: true, active: true,
        image: svgThumb('AMOLED Watch Pro', '#FF6B00', '#C2410C', '⌚'),
        images: [svgThumb('AMOLED Watch Pro', '#FF6B00', '#C2410C', '⌚'), svgThumb('Watch Strap View', '#0F172A', '#1E293B', '🖤')],
        description: '1.43" Always-On AMOLED Display with Bluetooth Calling, SpO2 & Heart Rate monitoring, and IP68 waterproof body.',
        specs: 'Display: 1.43" AMOLED | Battery: 7 Days | Waterproof: IP68 | Strap: Silicone',
        variants: [
          { label: 'Matte Black', price: 2890, stock: 15 },
          { label: 'Desert Gold', price: 2990, stock: 10 }
        ]
      },
      {
        id: 'prod_4', name: 'Galaxy A55 5G Smartphone', slug: 'galaxy-a55-5g-smartphone', sku: 'NW-PH-1004',
        type: 'variant', category: 'Electronics & Gadgets', subCategory: 'Smartphones', childCategory: 'Wireless Headphones',
        brand: 'Samsung', price: 42500, oldPrice: 46000, stock: 12, rating: 4.9, reviewsCount: 19, isDeal: true, isFeatured: true, active: true,
        image: svgThumb('Galaxy A55 5G', '#0284C7', '#0369A1', '📱'),
        description: 'Super AMOLED 120Hz display, 50MP OIS triple camera, 5000mAh battery with official warranty.',
        specs: 'RAM: 8GB | Display: 6.6" 120Hz | Camera: 50MP OIS | Battery: 5000mAh',
        variants: [
          { label: '128GB', price: 42500, stock: 7 },
          { label: '256GB', price: 46500, stock: 5 }
        ]
      },
      {
        id: 'prod_5', name: 'Espresso Coffee Maker', slug: 'espresso-coffee-maker', sku: 'NW-HM-1005',
        type: 'single', category: 'Home & Outdoor', subCategory: 'Kitchen Appliances', childCategory: 'Coffee Maker',
        brand: 'Philips', price: 6490, oldPrice: 7800, stock: 16, rating: 4.8, reviewsCount: 14, isDeal: false, isFeatured: true, active: true,
        image: svgThumb('Coffee Maker', '#7C2D12', '#431407', '☕'),
        description: '15-bar pressure espresso & cappuccino maker with milk frother wand for cafe-style coffee at home.',
        specs: 'Power: 1100W | Tank: 1.2L | Pressure: 15 Bar | Body: Stainless Steel',
        variants: []
      },
      {
        id: 'prod_6', name: "Women's Velvet Makeup Box", slug: 'womens-velvet-makeup-box', sku: 'NW-MK-1006',
        type: 'single', category: "Women's Beauty", subCategory: 'Makeup', childCategory: 'Lipstick & Gloss',
        brand: 'Nawadir Signature', price: 2150, oldPrice: 2800, stock: 40, rating: 4.9, reviewsCount: 37, isDeal: false, isFeatured: true, active: true,
        image: svgThumb('Velvet Makeup Box', '#BE185D', '#831843', '💄'),
        description: 'All-in-one bridal & party makeup gift box with matte lipsticks, eyeshadow palette, and setting spray.',
        specs: 'Items: 8 Pieces | Finish: Long-wear Matte | Packaging: Luxury Gift Box',
        variants: []
      },
      {
        id: 'prod_7', name: 'Nordic Soft Lounge Chair', slug: 'nordic-soft-lounge-chair', sku: 'NW-FR-1007',
        type: 'variant', category: 'Home & Outdoor', subCategory: 'Furniture', childCategory: 'Soft Chair',
        brand: 'Nawadir Signature', price: 7900, oldPrice: 9500, stock: 9, rating: 4.7, reviewsCount: 11, isDeal: false, isFeatured: true, active: true,
        image: svgThumb('Nordic Soft Chair', '#0F766E', '#115E59', '🪑'),
        description: 'Ergonomic velvet-upholstered accent chair with solid wood legs, ideal for living room or study.',
        specs: 'Material: Velvet & Oak Wood | Max Load: 130kg | Assembly: 5-Minute Setup',
        variants: [
          { label: 'Olive Green', price: 7900, stock: 5 },
          { label: 'Classic White', price: 8100, stock: 4 }
        ]
      },
      {
        id: 'prod_8', name: 'Digital Business Growth E-Book', slug: 'digital-business-growth-ebook', sku: 'NW-DG-1008',
        type: 'digital', category: 'Digital Products', subCategory: 'E-Books & Courses', childCategory: 'PDF Guide',
        brand: 'Nawadir Signature', price: 350, oldPrice: 700, stock: 999, rating: 5.0, reviewsCount: 24, isDeal: false, isFeatured: true, active: true,
        digitalUrl: 'https://nawadirbd.pages.dev/downloads/business-growth-guide.pdf',
        image: svgThumb('Business E-Book', '#4F46E5', '#312E81', '📘'),
        description: 'Instant digital download PDF guide covering Bangladesh e-commerce scaling, Facebook ads, and logistics.',
        specs: 'Format: PDF (140 Pages) | Delivery: Instant Digital Access | Language: Bangla & English',
        variants: []
      }
    ],
    banners: [
      { id: 'ban_1', title: 'Most Sales: Men\'s Grooming & Gadgets', subtitle: 'Up to 30% Off + Fast Delivery in Cumilla & Dhaka', cta: 'Shop Now', link: 'products', bg: 'linear-gradient(135deg, #0D7A3E 0%, #064E3B 100%)', active: true },
      { id: 'ban_2', title: 'Grand Electronics & Audio Festival', subtitle: 'Original Headphones, Smart Watches & Smartphones', cta: 'Explore Deals', link: 'products', bg: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', active: true },
      { id: 'ban_3', title: 'Cash On Delivery All Over Bangladesh', subtitle: 'Cumilla 90৳ • Dhaka 90৳ • Nationwide 120৳', cta: 'Order Today', link: 'products', bg: 'linear-gradient(135deg, #FF6B00 0%, #C2410C 100%)', active: true }
    ],
    ads: [],
    landingPages: [],
    supportMessages: [],
    popups: [
      { id: 'pop_1', title: 'Welcome to NAWADIR BD! 🎉', body: 'Use voucher code NAWADIR10 at checkout to get an instant 10% discount on your first order!', code: 'NAWADIR10', ctaText: 'Claim 10% Off', active: true }
    ],
    vouchers: [
      { id: 'v_1', code: 'NAWADIR10', type: 'percent', value: 10, minOrder: 500, expires: '2027-12-31', active: true, title: '10% Welcome Discount' },
      { id: 'v_2', code: 'CUMILLA50', type: 'fixed', value: 50, minOrder: 800, expires: '2027-06-30', active: true, title: '৳50 Off Special Voucher' },
      { id: 'v_3', code: 'EID200', type: 'fixed', value: 200, minOrder: 3000, expires: '2027-12-31', active: true, title: '৳200 Mega Order Discount' }
    ],
    orders: [
      {
        id: 'NW-2026-1001',
        customerName: 'Tanvir Ahmed',
        phone: '01711223344',
        email: 'tanvir@example.com',
        deliveryArea: 'In Cumilla',
        deliveryFee: 90,
        address: 'Kandirpar, Cumilla',
        paymentMethod: 'Bkash',
        txId: 'BKS9928172',
        paymentStatus: 'Paid',
        status: 'Delivered',
        items: [{ productId: 'prod_1', name: 'Major IV Wireless Headphone', variant: 'Matte Black', price: 3450, qty: 1 }],
        subtotal: 3450,
        discount: 0,
        total: 3540,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 'NW-2026-1002',
        customerName: 'Nusrat Jahan',
        phone: '01855667788',
        email: 'nusrat@example.com',
        deliveryArea: 'In Dhaka',
        deliveryFee: 90,
        address: 'Motijheel, Dhaka',
        paymentMethod: 'Cash On Delivery',
        txId: '',
        paymentStatus: 'Unpaid',
        status: 'Processing',
        items: [{ productId: 'prod_6', name: "Women's Velvet Makeup Box", variant: '', price: 2150, qty: 1 }],
        subtotal: 2150,
        discount: 215,
        total: 2025,
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
      }
    ],
    incompleteOrders: [
      {
        id: 'INC-101',
        customerName: 'Rakib Hasan',
        phone: '01911002233',
        deliveryArea: 'Whole Bangladesh',
        address: 'Agrabad, Chattogram',
        items: [{ productId: 'prod_3', name: 'Amoled Smart Watch Pro', price: 2890, qty: 1 }],
        updatedAt: new Date(Date.now() - 1800000).toISOString()
      }
    ],
    customOrders: [
      {
        id: 'CUST-201',
        customerName: 'Mahmudul Islam',
        phone: '01722334455',
        email: 'mahmud@example.com',
        details: 'Need 10 pieces of corporate gift sets with Nawadir BD packaging for Cumilla office.',
        status: 'Pending',
        createdAt: new Date(Date.now() - 7200000).toISOString()
      }
    ],
    customers: [
      { id: 'c_1', name: 'Tanvir Ahmed', email: 'tanvir@example.com', phone: '01711223344', address: 'Kandirpar, Cumilla', password: 'User@2026', active: true, createdAt: new Date(Date.now() - 86400000 * 10).toISOString() },
      { id: 'c_2', name: 'Nusrat Jahan', email: 'nusrat@example.com', phone: '01855667788', address: 'Motijheel, Dhaka', password: 'User@2026', active: true, createdAt: new Date(Date.now() - 86400000 * 4).toISOString() }
    ],
    reviews: [
      { id: 'rev_1', productId: 'prod_1', productName: 'Major IV Wireless Headphone', author: 'Tanvir Ahmed', rating: 5, comment: 'Original sound quality and super fast delivery in Cumilla!', approved: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
      { id: 'rev_2', productId: 'prod_3', productName: 'Amoled Smart Watch Pro', author: 'Sadia Afrin', rating: 5, comment: 'AMOLED display is super bright. Value for money.', approved: true, createdAt: new Date(Date.now() - 43200000).toISOString() }
    ],
    admins: [
      { id: 'adm_1', name: 'Abdullah Saymon', email: adminEmail, role: 'Super Admin', branch: 'Cumilla & Dhaka', active: true }
    ],
    workers: [
      { id: 'wrk_1', name: 'Md. Saimon Hasan', role: 'Branch Manager', branch: 'Gulistan, Dhaka', phone: '+8801794053799', active: true },
      { id: 'wrk_2', name: 'Ashraful Islam Ashik', role: 'Operations & Delivery', branch: 'Paduar Bazar, Cumilla', phone: '+8801928899572', active: true }
    ],
    expenses: [],
    blockedNumbers: [],
    blockedIps: [],
    oldBlocks: [],
    workHistory: [
      { id: 'wh_1', workerName: 'Ashraful Islam Ashik', task: 'Packed & dispatched Order #NW-2026-1001', branch: 'Cumilla', status: 'Completed', timestamp: new Date(Date.now() - 86400000).toISOString() },
      { id: 'wh_2', workerName: 'Md. Saimon Hasan', task: 'Verified Bkash payment for Dhaka orders', branch: 'Dhaka', status: 'Completed', timestamp: new Date(Date.now() - 14400000).toISOString() }
    ],
    carts: {},
    favourites: {},
    logs: [
      { id: 'log_1', actor: 'System', action: 'Initialized NAWADIR BD Cloudflare Storage', time: new Date().toISOString() }
    ]
  };
}

// ---------- Storage Layer (KV -> D1 -> Edge Cache + Isolate Memory) ----------
function getPersistentBindings(env) {
  const kv = env && (env.NAWADIR_KV || env.KV || null);
  const db = env && (env.NAWADIR_DB || env.DB || null);
  return { kv, db };
}

async function loadState(env) {
  const { kv, db } = getPersistentBindings(env);
  if (kv) {
    const raw = await kv.get(STORE_KEY);
    if (raw) return { state: JSON.parse(raw), engine: 'Cloudflare KV', persistent: true };
    const seed = getInitialSeedState(env);
    await kv.put(STORE_KEY, JSON.stringify(seed));
    return { state: seed, engine: 'Cloudflare KV', persistent: true };
  }

  if (db) {
    try {
      await db.prepare('CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)').run();
      const row = await db.prepare('SELECT value FROM kv_store WHERE key = ?').bind(STORE_KEY).first();
      if (row && row.value) return { state: JSON.parse(row.value), engine: 'Cloudflare D1', persistent: true };
      const seed = getInitialSeedState(env);
      await db.prepare('INSERT INTO kv_store (key, value, updated_at) VALUES (?, ?, ?)').bind(STORE_KEY, JSON.stringify(seed), new Date().toISOString()).run();
      return { state: seed, engine: 'Cloudflare D1', persistent: true };
    } catch (err) {
      console.error('Cloudflare D1 load error:', err);
      throw err;
    }
  }

  // Fallback: always check Edge Cache FIRST so isolates do not serve stale __NAWADIR_MEM__
  try {
    const cache = caches.default;
    const req = new Request(`${CACHE_ORIGIN}/${STORE_KEY}`);
    const res = await cache.match(req);
    if (res) {
      const parsed = await res.json();
      globalThis.__NAWADIR_MEM__ = parsed;
      return { state: parsed, engine: 'Cloudflare Edge Sync', persistent: true };
    }
  } catch (_) {}

  if (globalThis.__NAWADIR_MEM__) {
    return { state: globalThis.__NAWADIR_MEM__, engine: 'Cloudflare Sync', persistent: true };
  }

  const seed = getInitialSeedState(env);
  await saveState(env, seed);
  return { state: seed, engine: 'Cloudflare Edge Sync', persistent: true };
}

function normalizeBdPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880') && digits.length >= 13) return '0' + digits.slice(3, 13);
  if (digits.length === 10 && digits.startsWith('1')) return '0' + digits;
  return digits;
}

function getCustomerUsedVouchers(state, customerEmail, phone) {
  const emailLower = String(customerEmail || '').trim().toLowerCase();
  const normPh = normalizeBdPhone(phone);
  const used = new Set();
  if (emailLower) {
    const cust = (state.customers || []).find((c) => c.email && c.email.toLowerCase() === emailLower);
    if (cust && Array.isArray(cust.usedVouchers)) {
      cust.usedVouchers.forEach((code) => { if (code) used.add(String(code).trim().toUpperCase()); });
    }
  }
  (state.orders || []).forEach((o) => {
    const sameEmail = emailLower && o.email && String(o.email).trim().toLowerCase() === emailLower;
    const samePhone = normPh && o.phone && normalizeBdPhone(o.phone) === normPh;
    if ((sameEmail || samePhone) && o.couponCode && String(o.couponCode).trim()) {
      used.add(String(o.couponCode).trim().toUpperCase());
    }
  });
  return Array.from(used);
}

async function saveState(env, state) {
  const { kv, db } = getPersistentBindings(env);
  if (kv) {
    await kv.put(STORE_KEY, JSON.stringify(state));
    return;
  }
  if (db) {
    await db.prepare('CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)').run();
    await db.prepare('INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES (?, ?, ?)').bind(STORE_KEY, JSON.stringify(state), new Date().toISOString()).run();
    return;
  }
  globalThis.__NAWADIR_MEM__ = state;
  try {
    const cache = caches.default;
    const req = new Request(`${CACHE_ORIGIN}/${STORE_KEY}`);
    const res = new Response(JSON.stringify(state), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=31536000' }
    });
    await cache.put(req, res);
  } catch (_) {}
}

function addLog(state, actor, action) {
  state.logs = state.logs || [];
  state.logs.unshift({ id: 'log_' + Date.now() + Math.random().toString(36).slice(2, 5), actor, action, time: new Date().toISOString() });
  if (state.logs.length > 120) state.logs = state.logs.slice(0, 120);
}

function parseCookies(req) {
  const header = req.headers.get('Cookie') || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return out;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'CDN-Cache-Control': 'no-store',
      'Cloudflare-CDN-Cache-Control': 'no-store',
      'Vary': 'Cookie',
      ...extraHeaders
    }
  });
}

function slugify(str) {
  return String(str || '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}

function isAdminAuthorized(req, env, state) {
  const cookies = parseCookies(req);
  const token = cookies.nawadir_admin || req.headers.get('X-Admin-Token');
  if (!token) return null;
  try {
    const decoded = atob(token);
    const [email, sig] = decoded.split('::');
    const secret = (env && env.SESSION_SECRET) ? env.SESSION_SECRET : 'nawadir_bd_edge_secret_2026';
    if (sig !== secret.slice(0, 10)) return null;
    const adm = (state.admins || []).find((a) => a.email.toLowerCase() === email.toLowerCase() && a.active);
    return adm || { email, name: 'Admin', role: 'Super Admin' };
  } catch (_) {
    return null;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      const res = await env.ASSETS.fetch(request);
      if (res.status === 404 && !url.pathname.includes('.')) {
        const notFoundUrl = new URL('/404.html', url.origin);
        const nfRes = await env.ASSETS.fetch(new Request(notFoundUrl, request));
        return new Response(nfRes.body, { status: 404, headers: nfRes.headers });
      }
      return res;
    }
    return handleApiRequest(request, env);
  }
};

async function handleApiRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/?/, '');
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const { state, engine, persistent } = await loadState(env);
  const cookies = parseCookies(request);
  let sid = cookies.nawadir_sid;
  let setCookieHeaders = [];

  if (!sid) {
    sid = 'sid_' + crypto.randomUUID();
    setCookieHeaders.push(`nawadir_sid=${sid}; Path=/; Max-Age=2592000; SameSite=Lax`);
  }

  const respond = (data, status = 200, extra = []) => {
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'CDN-Cache-Control': 'no-store',
      'Cloudflare-CDN-Cache-Control': 'no-store',
      'Vary': 'Cookie'
    });
    [...setCookieHeaders, ...extra].forEach((c) => headers.append('Set-Cookie', c));
    return new Response(JSON.stringify(data), { status, headers });
  };

  let body = {};
  if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
    try {
      body = await request.json();
    } catch (_) {
      body = {};
    }
  }

  // ---------- 1. BOOTSTRAP ----------
  if (path === 'bootstrap' && method === 'GET') {
    const customerEmail = cookies.nawadir_cust || '';
    const customer = customerEmail ? (state.customers || []).find((c) => c.email === customerEmail) : null;
    const safeCustomer = (customer && customer.active !== false && customer.status !== 'Blocked') ? { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, address: customer.address, usedVouchers: getCustomerUsedVouchers(state, customer.email, customer.phone) } : null;
    const admin = isAdminAuthorized(request, env, state);
    return respond({
      ok: true,
      storageEngine: engine,
      storagePersistent: Boolean(persistent),
      siteSettings: { ...(state.siteSettings || {}), socialLinks: (state.siteSettings && state.siteSettings.socialLinks) ? state.siteSettings.socialLinks : {} },
      paymentMethods: state.paymentMethods,
      deliveryAreas: state.deliveryAreas,
      categories: state.categories,
      brands: state.brands,
      variants: state.variants,
      products: state.products,
      banners: state.banners,
      ads: state.ads || [],
      landingPages: (state.landingPages || []).filter((lp) => lp.status !== 'Draft').map((lp) => ({ id: lp.id, title: lp.title, slug: lp.slug, status: lp.status })),
      popups: state.popups,
      vouchers: state.vouchers,
      reviews: (state.reviews || []).filter((r) => r.approved),
      cart: (state.carts && state.carts[sid]) ? state.carts[sid] : [],
      favourites: (state.favourites && state.favourites[sid]) ? state.favourites[sid] : [],
      customer: safeCustomer,
      admin: admin ? { name: admin.name, email: admin.email, role: admin.role } : null
    });
  }

  // ---------- 2. CART & FAVOURITES ----------
  if (path === 'cart/update' && method === 'POST') {
    state.carts = state.carts || {};
    state.carts[sid] = Array.isArray(body.cart) ? body.cart : [];
    await saveState(env, state);
    return respond({ ok: true, cart: state.carts[sid] });
  }

  if (path === 'favourites/toggle' && method === 'POST') {
    state.favourites = state.favourites || {};
    const list = state.favourites[sid] || [];
    const pid = body.productId;
    const idx = list.indexOf(pid);
    if (idx > -1) list.splice(idx, 1);
    else if (pid) list.push(pid);
    state.favourites[sid] = list;
    await saveState(env, state);
    return respond({ ok: true, favourites: list });
  }

  // ---------- 3. CUSTOMER AUTH & PANEL ----------
  if (path === 'auth/register' && method === 'POST') {
    const { name, email, phone, password, address } = body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);
    if (!name || !cleanEmail || !cleanPhone || !password) {
      return respond({ ok: false, error: 'নাম, ইমেইল, মোবাইল নম্বর ও পাসওয়ার্ড আবশ্যক।' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return respond({ ok: false, error: 'সঠিক ইমেইল ঠিকানা দিন।' }, 400);
    }
    if (cleanPhone.length < 10) {
      return respond({ ok: false, error: 'সঠিক মোবাইল নম্বর দিন।' }, 400);
    }
    if ((state.customers || []).some((c) => String(c.email || '').toLowerCase() === cleanEmail)) {
      return respond({ ok: false, error: 'এই ইমেইল দিয়ে ইতিমধ্যে একটি একাউন্ট খোলা হয়েছে।' }, 409);
    }
    if ((state.customers || []).some((c) => normalizePhone(c.phone) === cleanPhone)) {
      return respond({ ok: false, error: 'এই মোবাইল নম্বর দিয়ে ইতিমধ্যে একটি একাউন্ট খোলা হয়েছে।' }, 409);
    }
    const cust = {
      id: 'c_' + Date.now(),
      name: String(name).trim(),
      email: cleanEmail,
      phone: cleanPhone,
      address: String(address || '').trim(),
      password,
      active: true,
      createdAt: new Date().toISOString()
    };
    state.customers.push(cust);
    addLog(state, cust.name, `Customer registered (${cleanEmail})`);
    await saveState(env, state);
    return respond({ ok: true, customer: { id: cust.id, name: cust.name, email: cust.email, phone: cust.phone, address: cust.address } }, 200, [
      `nawadir_cust=${encodeURIComponent(cust.email)}; Path=/; SameSite=Lax`
    ]);
  }

  if (path === 'auth/login' && method === 'POST') {
    const identifier = String(body.identifier || body.email || body.phone || '').trim();
    const idLower = identifier.toLowerCase();
    const idPhone = normalizePhone(identifier);
    const { password } = body;
    const cust = (state.customers || []).find((c) => {
      const emailMatch = String(c.email || '').toLowerCase() === idLower;
      const phoneMatch = idPhone.length >= 10 && normalizePhone(c.phone) === idPhone;
      return (emailMatch || phoneMatch) && c.password === password;
    });
    if (!cust) return respond({ ok: false, error: 'ইমেইল/মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়।' }, 401);
    if (!cust.active) return respond({ ok: false, error: 'আপনার একাউন্টটি সাময়িকভাবে বন্ধ আছে।' }, 403);
    return respond({ ok: true, customer: { id: cust.id, name: cust.name, email: cust.email, phone: cust.phone, address: cust.address } }, 200, [
      `nawadir_cust=${encodeURIComponent(cust.email)}; Path=/; SameSite=Lax`
    ]);
  }

  if (path === 'auth/logout' && method === 'POST') {
    return respond({ ok: true }, 200, [`nawadir_cust=; Path=/; Max-Age=0; SameSite=Lax`]);
  }

  if (path === 'customer/orders' && method === 'GET') {
    const email = cookies.nawadir_cust;
    if (!email) return respond({ ok: false, error: 'Not signed in' }, 401);
    const cust = (state.customers || []).find((c) => c.email === email);
    const orders = (state.orders || []).filter((o) =>
      (o.email && o.email.toLowerCase() === email.toLowerCase()) ||
      (cust && cust.phone && o.phone === cust.phone)
    );
    return respond({ ok: true, orders });
  }

  if (path === 'customer/profile' && method === 'PUT') {
    const email = cookies.nawadir_cust;
    if (!email) return respond({ ok: false, error: 'Not signed in' }, 401);
    const cust = (state.customers || []).find((c) => c.email === email);
    if (!cust) return respond({ ok: false, error: 'Customer not found' }, 404);
    if (body.name) cust.name = body.name;
    if (body.phone !== undefined) {
      const cleanP = normalizePhone(body.phone);
      if (cleanP && (state.customers || []).some((c) => c.id !== cust.id && normalizePhone(c.phone) === cleanP)) {
        return respond({ ok: false, error: 'এই মোবাইল নম্বর দিয়ে ইতিমধ্যে অন্য একটি একাউন্ট আছে।' }, 409);
      }
      cust.phone = cleanP;
    }
    if (body.address !== undefined) cust.address = body.address;
    if (body.password) cust.password = body.password;
    const profileHtml = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#0D7A3E;color:#fff;padding:18px 22px;">
          <h2 style="margin:0;">NAWADIR BD — প্রোফাইল আপডেট হয়েছে</h2>
        </div>
        <div style="padding:20px 22px;color:#0F172A;">
          <p>প্রিয় <strong>${cust.name}</strong>, আপনার একাউন্ট প্রোফাইলের তথ্য সফলভাবে আপডেট করা হয়েছে।</p>
          <p style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;line-height:1.7;">
            <strong>নাম:</strong> ${cust.name}<br/>
            <strong>ইমেইল:</strong> ${cust.email}<br/>
            <strong>মোবাইল:</strong> ${cust.phone || '—'}<br/>
            <strong>ঠিকানা:</strong> ${cust.address || '—'}<br/>
            <strong>সময়:</strong> ${new Date().toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })}
          </p>
          ${body.password ? '<p style="color:#DC2626;font-weight:bold;">নোট: আপনার একাউন্টের পাসওয়ার্ডও পরিবর্তন করা হয়েছে।</p>' : ''}
          <p style="font-size:12px;color:#64748b;">এই পরিবর্তন আপনি না করে থাকলে অনুগ্রহ করে দ্রুত আমাদের সাপোর্টে যোগাযোগ করুন: abdullahsaymon2@gmail.com</p>
        </div>
      </div>`;
    const profMail = await sendEmailNotification(cust.email, 'NAWADIR BD — আপনার প্রোফাইল তথ্য আপডেট হয়েছে', profileHtml, env, (env && env.OWNER_EMAIL) || 'abdullahsaymon2@gmail.com');
    addLog(state, cust.email, 'Customer updated profile (notification processed)');
    await saveState(env, state);
    return respond({
      ok: true,
      emailSent: Boolean(profMail && profMail.sent),
      customer: { id: cust.id, name: cust.name, email: cust.email, phone: cust.phone, address: cust.address, usedVouchers: getCustomerUsedVouchers(state, cust.email, cust.phone) }
    });
  }

  if (path === 'customer/password' && method === 'PUT') {
    const email = cookies.nawadir_cust;
    if (!email) return respond({ ok: false, error: 'Not signed in' }, 401);
    const cust = (state.customers || []).find((c) => c.email === email);
    if (!cust) return respond({ ok: false, error: 'Customer not found' }, 404);
    if (cust.password !== body.oldPassword) return respond({ ok: false, error: 'Old password is incorrect' }, 400);
    if (!body.newPassword || body.newPassword.length < 6) return respond({ ok: false, error: 'New password must be at least 6 characters' }, 400);
    cust.password = body.newPassword;
    addLog(state, cust.email, 'Customer changed password using old password');
    await saveState(env, state);
    return respond({ ok: true, message: 'Password updated successfully!' });
  }

  if (path === 'auth/send-reset-code' && method === 'POST') {
    const identifier = String(body.email || cookies.nawadir_cust || '').trim();
    const idLower = identifier.toLowerCase();
    const idPhone = normalizePhone(identifier);
    const cust = (state.customers || []).find((c) =>
      String(c.email || '').toLowerCase() === idLower || (idPhone.length >= 10 && normalizePhone(c.phone) === idPhone)
    );
    if (!cust) return respond({ ok: false, error: 'এই ইমেইল বা মোবাইল নম্বরে কোনো একাউন্ট পাওয়া যায়নি।' }, 404);
    const codeOtp = String(Math.floor(100000 + Math.random() * 900000));
    state.resetCodes = state.resetCodes || {};
    state.resetCodes[cust.email.toLowerCase()] = { code: codeOtp, expires: Date.now() + 600000 };
    const mailRes = await sendEmailNotification(
      cust.email,
      'NAWADIR BD - Password Reset Verification Code',
      `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#0D7A3E;margin-top:0;">Password Reset Code</h2>
        <p>Hello <strong>${cust.name}</strong>,</p>
        <p>Your 6-digit password reset verification code is:</p>
        <div style="font-size:32px;font-weight:800;color:#0D7A3E;letter-spacing:6px;background:#f0fdf4;padding:12px 16px;border-radius:8px;text-align:center;margin:16px 0;">${codeOtp}</div>
        <p style="color:#64748b;font-size:13px;">This code is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      </div>`,
      env
    );
    addLog(state, cust.email, 'Password reset verification code sent to email');
    await saveState(env, state);
    if (!mailRes.sent) {
      return respond({
        ok: false,
        mailSent: false,
        error: 'এই মুহূর্তে ইমেইল পাঠানো যায়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা সাপোর্টে যোগাযোগ করুন।'
      }, 503);
    }
    return respond({
      ok: true,
      mailSent: true,
      email: cust.email,
      message: `ভেরিফিকেশন কোড আপনার ইমেইল (${cust.email})-এ পাঠানো হয়েছে। ইনবক্স ও স্প্যাম ফোল্ডার চেক করুন।`
    });
  }

  if (path === 'auth/reset-password-code' && method === 'POST') {
    const email = String(body.email || cookies.nawadir_cust || '').trim().toLowerCase();
    const cust = (state.customers || []).find((c) => c.email.toLowerCase() === email);
    if (!cust) return respond({ ok: false, error: 'Account not found' }, 404);
    const rec = state.resetCodes && state.resetCodes[email];
    if (!rec || rec.code !== String(body.code || '').trim() || Date.now() > rec.expires) {
      return respond({ ok: false, error: 'Invalid or expired verification code' }, 400);
    }
    if (!body.newPassword || body.newPassword.length < 6) return respond({ ok: false, error: 'New password must be at least 6 characters' }, 400);
    cust.password = body.newPassword;
    delete state.resetCodes[email];
    addLog(state, cust.email, 'Customer reset password via email verification code');
    await saveState(env, state);
    return respond({ ok: true, message: 'Password reset successfully!' });
  }

  // ---------- 4. ORDERS, INCOMPLETE ORDERS, CUSTOM ORDERS, TRACKING ----------
  if (path === 'orders/incomplete' && method === 'POST') {
    if (!body.phone && !body.customerName && !body.email) return respond({ ok: true });
    state.incompleteOrders = state.incompleteOrders || [];
    const normInPhone = normalizeBdPhone(body.phone);
    // If this customer/session already completed an order with these items very recently, skip saving incomplete
    const existingIdx = state.incompleteOrders.findIndex((x) =>
      (sid && x.sid === sid) ||
      (normInPhone && normalizeBdPhone(x.phone) === normInPhone) ||
      (body.email && x.email && String(x.email).toLowerCase() === String(body.email).toLowerCase())
    );
    const itemsList = Array.isArray(body.items) ? body.items : [];
    const draftSubtotal = itemsList.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0) || Number(body.subtotal || 0);
    const draft = {
      id: existingIdx > -1 ? state.incompleteOrders[existingIdx].id : 'INC-' + Math.floor(100 + Math.random() * 900),
      sid,
      customerName: body.customerName || 'Guest',
      phone: body.phone || '',
      email: body.email || '',
      deliveryArea: body.deliveryArea || '',
      address: body.address || '',
      items: itemsList,
      subtotal: draftSubtotal,
      updatedAt: new Date().toISOString()
    };
    if (existingIdx > -1) state.incompleteOrders[existingIdx] = draft;
    else state.incompleteOrders.unshift(draft);
    await saveState(env, state);
    return respond({ ok: true });
  }

  if (path === 'orders/create' && method === 'POST') {
    const { customerName, phone, email, deliveryArea, address, paymentMethod, txId, couponCode, items } = body;
    if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
      return respond({ ok: false, error: 'Required checkout fields missing' }, 400);
    }
    const clientIp = (request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || '').split(',')[0].trim();
    const normPhone = String(phone || '').replace(/\D/g, '');
    const isPhoneBlocked = (state.blockedNumbers || []).some((b) => b.active !== false && normPhone && String(b.phone || '').replace(/\D/g, '') === normPhone);
    const isIpBlocked = clientIp && (state.blockedIps || []).some((b) => b.active !== false && String(b.ip || '').trim() === clientIp);
    if (isPhoneBlocked || isIpBlocked) {
      return respond({ ok: false, error: 'দুঃখিত, এই নম্বর বা ডিভাইস থেকে অর্ডার গ্রহণ করা যাচ্ছে না।' }, 403);
    }
    const hasDigitalItem = items.some((it) => {
      const p = (state.products || []).find((pr) => pr.id === it.productId);
      return p && p.type === 'digital';
    });
    const pmNorm = String(paymentMethod || '').toLowerCase();
    if (hasDigitalItem && (pmNorm.includes('cash') || pmNorm.includes('cod'))) {
      return respond({ ok: false, error: 'ডিজিটাল পণ্যের জন্য Cash On Delivery প্রযোজ্য নয়। অনুগ্রহ করে অনলাইন পেমেন্ট নির্বাচন করুন।' }, 400);
    }
    const areaObj = (state.deliveryAreas || []).find((d) => d.name === deliveryArea) || state.deliveryAreas[0];
    const deliveryFee = areaObj ? Number(areaObj.fee) : 90;
    const subtotal = items.reduce((s, it) => s + Number(it.price) * Number(it.qty), 0);

    let discount = 0;
    let appliedCoupon = '';
    const loggedCustEmail = cookies.nawadir_cust || '';
    const loggedCust = loggedCustEmail ? (state.customers || []).find((c) => c.email.toLowerCase() === loggedCustEmail.toLowerCase() && c.active !== false) : null;
    if (couponCode && String(couponCode).trim()) {
      const cleanCode = String(couponCode).trim().toUpperCase();
      if (!loggedCust) {
        return respond({ ok: false, error: 'ভাউচার বা ডিসকাউন্ট কোড ব্যবহার করতে অনুগ্রহ করে প্রথমে লগইন করুন।' }, 401);
      }
      const usedBefore = getCustomerUsedVouchers(state, loggedCust.email, phone || loggedCust.phone);
      if (usedBefore.includes(cleanCode)) {
        return respond({ ok: false, error: 'এই অফার আপনি ইতিমধ্যেই ব্যবহার করে ফেলেছেন।' }, 400);
      }
      const v = (state.vouchers || []).find((vc) => vc.code.toUpperCase() === cleanCode && vc.active);
      if (!v) {
        return respond({ ok: false, error: 'এই ভাউচার/অফার কোডটি সঠিক নয় বা বর্তমানে বন্ধ আছে।' }, 400);
      }
      if (subtotal < Number(v.minOrder || 0)) {
        return respond({ ok: false, error: `এই ভাউচারটি ব্যবহার করতে ন্যূনতম ৳${Number(v.minOrder || 0)} টাকার অর্ডার করতে হবে।` }, 400);
      }
      discount = v.type === 'percent' ? Math.round((subtotal * Number(v.value)) / 100) : Number(v.value);
      appliedCoupon = cleanCode;
    }
    const total = Math.max(0, subtotal - discount + deliveryFee);
    const orderId = 'NW-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const orderSource = body.source ? String(body.source).trim() : (loggedCust ? loggedCust.name : 'Guest');

    const newOrder = {
      id: orderId,
      customerName,
      phone,
      email: email || (loggedCust ? loggedCust.email : ''),
      source: orderSource,
      deliveryArea: areaObj ? areaObj.name : deliveryArea,
      deliveryFee,
      address,
      paymentMethod: paymentMethod || 'Cash On Delivery',
      txId: txId || '',
      paymentStatus: txId ? 'Pending Verification' : 'Unpaid',
      status: 'Pending',
      items,
      subtotal,
      discount,
      couponCode: appliedCoupon,
      total,
      clientIp: clientIp || '',
      createdAt: new Date().toISOString()
    };

    if (appliedCoupon && loggedCust) {
      loggedCust.usedVouchers = Array.isArray(loggedCust.usedVouchers) ? loggedCust.usedVouchers : [];
      if (!loggedCust.usedVouchers.includes(appliedCoupon)) loggedCust.usedVouchers.push(appliedCoupon);
    }

    state.orders.unshift(newOrder);
    // Deduct stock
    items.forEach((it) => {
      const p = state.products.find((pr) => pr.id === it.productId);
      if (p && p.type !== 'digital') {
        p.stock = Math.max(0, Number(p.stock) - Number(it.qty));
      }
    });
    // Clear cart & incomplete order
    if (state.carts) state.carts[sid] = [];
    if (state.incompleteOrders) {
      const doneEmail = String(newOrder.email || '').trim().toLowerCase();
      state.incompleteOrders = state.incompleteOrders.filter((inc) => {
        const sameSid = sid && inc.sid === sid;
        const samePhone = normPhone && inc.phone && normalizeBdPhone(inc.phone) === normalizeBdPhone(phone);
        const sameEmail = doneEmail && inc.email && String(inc.email).trim().toLowerCase() === doneEmail;
        return !(sameSid || samePhone || sameEmail);
      });
    }
    const trackUrl = `${url.origin}/track.html?order=${encodeURIComponent(orderId)}`;
    const invoiceHtml = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;padding:24px;border-radius:12px;">
        <h2 style="color:#0D7A3E;">NAWADIR BD — Order Confirmation</h2>
        <p>Dear <strong>${customerName}</strong>, thank you for your order <strong>${orderId}</strong>!</p>
        <p><strong>Delivery Area:</strong> ${newOrder.deliveryArea} (৳${deliveryFee})<br/>
        <strong>Payment Method:</strong> ${newOrder.paymentMethod}<br/>
        <strong>Grand Total:</strong> ৳${total}</p>
        <p><a href="${trackUrl}" style="background:#0D7A3E;color:#fff;padding:10px 18px;text-decoration:none;border-radius:6px;display:inline-block;">Track Order Details</a></p>
      </div>`;

    const ownerEmail = (env && env.OWNER_EMAIL) ? env.OWNER_EMAIL : ((state.siteSettings && state.siteSettings.email) || 'abdullahsaymon2@gmail.com');
    const itemsRowsHtml = (newOrder.items || []).map((it) => `<li>${it.name} × ${it.qty} — ৳${(Number(it.price || 0) * Number(it.qty || 1)).toLocaleString()}${it.variant ? ` (${it.variant})` : ''}</li>`).join('');
    const ownerReminderHtml = `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#0D7A3E;color:#fff;padding:18px 22px;">
          <h2 style="margin:0;">আপনার একটি নতুন অর্ডার ${orderId} এসেছে</h2>
          <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Order Source: ${orderSource}</p>
        </div>
        <div style="padding:20px 22px;color:#0F172A;line-height:1.65;">
          <h3 style="margin-top:0;color:#0D7A3E;font-size:15px;">কাস্টমারের তথ্য</h3>
          <p style="margin:0 0 12px;">
            <strong>নাম:</strong> ${customerName}<br/>
            <strong>মোবাইল:</strong> ${phone}<br/>
            <strong>ইমেইল:</strong> ${newOrder.email || 'দেওয়া হয়নি'}<br/>
            <strong>ঠিকানা:</strong> ${address} (${newOrder.deliveryArea})<br/>
            <strong>পেমেন্ট মেথড:</strong> ${newOrder.paymentMethod}${newOrder.txId ? ` | TxID: ${newOrder.txId}` : ''}
          </p>
          <h3 style="color:#0D7A3E;font-size:15px;">অর্ডারকৃত পণ্যসমূহ</h3>
          <ul style="margin:0 0 12px;padding-left:20px;">${itemsRowsHtml}</ul>
          <p style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
            <strong>সাবটোটাল:</strong> ৳${subtotal.toLocaleString()}<br/>
            <strong>ভাউচার/অফার:</strong> ${appliedCoupon ? `${appliedCoupon} (-৳${discount.toLocaleString()})` : 'কোনো ভাউচার ব্যবহার করা হয়নি'}<br/>
            <strong>ডেলিভারি চার্জ:</strong> ৳${deliveryFee.toLocaleString()}<br/>
            <strong style="font-size:16px;color:#0D7A3E;">সর্বমোট: ৳${total.toLocaleString()}</strong>
          </p>
          <p><a href="${trackUrl}" style="background:#0D7A3E;color:#fff;padding:10px 18px;text-decoration:none;border-radius:6px;display:inline-block;">অর্ডার ট্র্যাক ও বিস্তারিত দেখুন</a></p>
        </div>
      </div>`;
    if (newOrder.email) {
      await sendEmailNotification(newOrder.email, `NAWADIR BD Order ${orderId} — Confirmation`, invoiceHtml, env, ownerEmail);
    }
    await sendEmailNotification(ownerEmail, `আপনার একটি নতুন অর্ডার ${orderId} এসেছে`, ownerReminderHtml, env, newOrder.email || ownerEmail);
    addLog(state, customerName, `Placed order ${orderId} (৳${total})`);
    await saveState(env, state);
    return respond({ ok: true, order: newOrder, trackUrl });
  }

  if (path === 'orders/track' && method === 'GET') {
    const rawQ = (url.searchParams.get('q') || '').trim();
    const q = rawQ.toLowerCase();
    const normQ = normalizeBdPhone(rawQ);
    if (!q) return respond({ ok: false, error: 'Order ID or Phone required' }, 400);
    const matches = (state.orders || []).filter((o) => {
      const idMatch = o.id && o.id.toLowerCase() === q;
      const partialId = q.length >= 5 && o.id && o.id.toLowerCase().includes(q);
      const normOrderPhone = normalizeBdPhone(o.phone);
      const phoneMatch = normQ.length >= 6 && normOrderPhone && (normOrderPhone === normQ || normOrderPhone.includes(normQ) || normQ.includes(normOrderPhone));
      const emailMatch = q.includes('@') && o.email && String(o.email).toLowerCase() === q;
      return idMatch || partialId || phoneMatch || emailMatch;
    }).map((o) => {
      const digitalItems = (o.items || []).map((it) => {
        const prod = (state.products || []).find((pr) => pr.id === it.productId || pr.name === it.name);
        return prod && prod.type === 'digital' && prod.digitalUrl ? { name: prod.name, url: prod.digitalUrl } : null;
      }).filter(Boolean);
      const isApproved = o.digitalApproved === true ||
        ['Confirmed', 'Processing', 'Shipped', 'Delivered'].includes(o.status) ||
        String(o.paymentStatus || '').toLowerCase() === 'paid';
      return {
        ...o,
        hasDigital: digitalItems.length > 0,
        digitalApproved: isApproved,
        digitalDownloads: isApproved ? digitalItems : []
      };
    });
    return respond({ ok: true, orders: matches });
  }

  if (path === 'custom-orders/create' && method === 'POST') {
    const { customerName, phone, email, address, details, productName, productLink, productImage, quantity, price } = body;
    if (!customerName || !phone || !details) return respond({ ok: false, error: 'Name, phone and details required' }, 400);
    state.customOrders = state.customOrders || [];
    const co = {
      id: 'CUST-' + Math.floor(100 + Math.random() * 900),
      customerName,
      phone,
      email: email || '',
      address: address || '',
      productName: productName || '',
      productLink: productLink || '',
      productImage: productImage || '',
      quantity: quantity ? Number(quantity) : 1,
      price: price ? Number(price) : 0,
      details,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    state.customOrders.unshift(co);
    addLog(state, customerName, `Submitted custom order / inquiry (${co.id})`);
    await saveState(env, state);
    return respond({ ok: true, customOrder: co });
  }

  if (path === 'reviews/create' && method === 'POST') {
    const loggedEmail = String(cookies.nawadir_cust || '').trim().toLowerCase();
    const loggedCust = loggedEmail ? (state.customers || []).find((c) => c.email && c.email.toLowerCase() === loggedEmail) : null;
    if (!loggedCust) {
      return respond({ ok: false, error: 'রিভিউ লিখতে হলে অবশ্যই লগইন করতে হবে।' }, 401);
    }
    if (loggedCust.active === false || loggedCust.status === 'Blocked') {
      return respond({ ok: false, error: 'দুঃখিত, আপনার একাউন্টটি ব্লক করা রয়েছে তাই রিভিউ দেওয়া যাচ্ছে না।' }, 403);
    }
    const { productId, productName, rating, comment } = body;
    if (!productId || !comment || !String(comment).trim()) {
      return respond({ ok: false, error: 'প্রোডাক্ট ও আপনার রিভিউ মন্তব্য দেওয়া আবশ্যক।' }, 400);
    }
    const prod = (state.products || []).find((pr) => pr.id === productId || pr.name === productName);
    state.reviews = state.reviews || [];
    state.reviews.unshift({
      id: 'rev_' + Date.now(),
      productId,
      productName: productName || (prod ? prod.name : ''),
      productImage: prod ? (prod.image || '') : '',
      author: loggedCust.name || loggedCust.email,
      email: loggedCust.email || '',
      phone: loggedCust.phone || '',
      address: loggedCust.address || '',
      rating: Math.max(1, Math.min(5, Number(rating || 5))),
      comment: String(comment).trim(),
      approved: false,
      createdAt: new Date().toISOString()
    });
    addLog(state, loggedCust.email, `Submitted review for ${productName || productId}`);
    await saveState(env, state);
    return respond({ ok: true, message: 'আপনার রিভিউ জমা হয়েছে! এডমিন অনুমোদনের পর প্রকাশিত হবে।' });
  }

  // ---------- 4B. PUBLIC LANDING PAGES ----------
  if (path === 'landing-pages' && method === 'GET') {
    const slug = (url.searchParams.get('slug') || '').trim().toLowerCase();
    const list = state.landingPages || [];
    if (slug) {
      const lp = list.find((x) => String(x.slug || '').toLowerCase() === slug || x.id === slug);
      if (!lp || lp.status === 'Draft') {
        const admin = isAdminAuthorized(request, env, state);
        if (!lp || !admin) return respond({ ok: false, error: 'Landing page not found' }, 404);
      }
      return respond({ ok: true, landingPage: lp });
    }
    return respond({ ok: true, landingPages: list.filter((x) => x.status !== 'Draft') });
  }

  // ---------- 4C. CUSTOMER LIVE SUPPORT (LOGIN REQUIRED) ----------
  if (path === 'support/messages' && method === 'GET') {
    const custEmail = cookies.nawadir_cust || '';
    const cust = custEmail ? (state.customers || []).find((c) => c.email.toLowerCase() === custEmail.toLowerCase() && c.active !== false) : null;
    if (!cust) return respond({ ok: false, error: 'লাইভ সাপোর্টে মেসেজ করতে অনুগ্রহ করে লগইন করুন।' }, 401);
    state.supportMessages = state.supportMessages || [];
    let changed = false;
    const msgs = state.supportMessages.filter((m) => String(m.customerEmail || '').toLowerCase() === cust.email.toLowerCase());
    msgs.forEach((m) => {
      if (m.sender === 'admin' && m.status !== 'read' && m.status !== 'rejected') {
        m.status = 'read';
        changed = true;
      }
    });
    if (changed) await saveState(env, state);
    return respond({ ok: true, messages: msgs, customer: { id: cust.id, name: cust.name, email: cust.email, phone: cust.phone } });
  }

  if (path === 'support/send' && method === 'POST') {
    const custEmail = cookies.nawadir_cust || '';
    const cust = custEmail ? (state.customers || []).find((c) => c.email.toLowerCase() === custEmail.toLowerCase() && c.active !== false) : null;
    if (!cust) return respond({ ok: false, error: 'লাইভ সাপোর্টে মেসেজ করতে অনুগ্রহ করে লগইন করুন।' }, 401);
    const text = String(body.text || '').trim();
    const image = String(body.image || '').trim();
    const productLink = String(body.productLink || '').trim();
    const productName = String(body.productName || '').trim();
    const productPrice = body.productPrice !== undefined && body.productPrice !== '' ? Number(body.productPrice) : null;
    if (!text && !image && !productLink && !productName) {
      return respond({ ok: false, error: 'মেসেজ, ছবি বা পণ্যের তথ্য দিন।' }, 400);
    }
    state.supportMessages = state.supportMessages || [];
    const msg = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      customerEmail: cust.email.toLowerCase(),
      customerName: cust.name,
      customerPhone: cust.phone || '',
      sender: 'customer',
      text,
      image,
      productLink,
      productName,
      productPrice,
      status: 'sent',
      createdAt: new Date().toISOString()
    };
    state.supportMessages.push(msg);
    if (state.supportMessages.length > 1000) state.supportMessages = state.supportMessages.slice(-1000);
    await saveState(env, state);
    return respond({ ok: true, message: msg });
  }

  // ---------- 5. ADMIN AUTH ----------
  if (path === 'admin/login' && method === 'POST') {
    const { email, password } = body;
    const envEmail = (env && env.ADMIN_EMAIL) ? env.ADMIN_EMAIL : 'abdullahsaymon2@gmail.com';
    const envPasswords = ((env && env.ADMIN_PASSWORDS) ? env.ADMIN_PASSWORDS : 'Admin@2026,Abdullah@2026').split(',').map((s) => s.trim());
    const secret = (env && env.SESSION_SECRET) ? env.SESSION_SECRET : 'nawadir_bd_edge_secret_2026';

    const matchedEnv = String(email || '').trim().toLowerCase() === envEmail.toLowerCase() && envPasswords.includes(String(password || ''));
    const matchedAdmin = (state.admins || []).find((a) => a.email.toLowerCase() === String(email || '').trim().toLowerCase() && a.password && a.password === password && a.active);

    if (!matchedEnv && !matchedAdmin) {
      return respond({ ok: false, error: 'Invalid Admin Email or Password' }, 401);
    }

    const token = btoa(`${email}::${secret.slice(0, 10)}`);
    addLog(state, email, 'Admin logged in');
    await saveState(env, state);
    return respond({ ok: true, admin: { email, name: matchedAdmin ? matchedAdmin.name : 'Abdullah Saymon', role: 'Super Admin' } }, 200, [
      `nawadir_admin=${token}; Path=/; SameSite=Lax`
    ]);
  }

  if (path === 'admin/logout' && method === 'POST') {
    return respond({ ok: true }, 200, [`nawadir_admin=; Path=/; Max-Age=0; SameSite=Lax`]);
  }

  // ---------- 6. ADMIN PROTECTED ROUTES ----------
  if (path.startsWith('admin/')) {
    const admin = isAdminAuthorized(request, env, state);
    if (!admin) return respond({ ok: false, error: 'Unauthorized Admin Access' }, 401);

    if (path === 'admin/overview' && method === 'GET') {
      return respond({
        ok: true,
        storageEngine: engine,
        storagePersistent: Boolean(persistent),
        ads: state.ads || [],
        landingPages: state.landingPages || [],
        orders: state.orders || [],
        incompleteOrders: state.incompleteOrders || [],
        customOrders: state.customOrders || [],
        customers: (state.customers || []).map((c) => ({ id: c.id, name: c.name, email: c.email, phone: c.phone, address: c.address, active: c.active !== false, status: c.status || (c.active === false ? 'Blocked' : 'Active'), createdAt: c.createdAt })),
        reviews: state.reviews || [],
        admins: state.admins || [],
        workers: state.workers || [],
        workHistory: state.workHistory || [],
        expenses: state.expenses || [],
        blockedNumbers: state.blockedNumbers || [],
        blockedIps: state.blockedIps || [],
        oldBlocks: state.oldBlocks || [],
        logs: state.logs || []
      });
    }

    // Products CRUD (with duplicate Name & SKU validation!)
    if (path === 'admin/products' && method === 'POST') {
      const p = body;
      const nameNorm = String(p.name || '').trim().toLowerCase();
      const skuNorm = String(p.sku || '').trim().toLowerCase();
      if (!nameNorm || !skuNorm) return respond({ ok: false, error: 'Product Name and SKU are required' }, 400);
      if (state.products.some((x) => x.name.trim().toLowerCase() === nameNorm)) {
        return respond({ ok: false, error: `Duplicate Product Name: "${p.name}" already exists!` }, 409);
      }
      if (state.products.some((x) => x.sku.trim().toLowerCase() === skuNorm)) {
        return respond({ ok: false, error: `Duplicate SKU: "${p.sku}" already exists!` }, 409);
      }
      const newProd = {
        id: 'prod_' + Date.now(),
        name: p.name.trim(),
        slug: p.slug ? slugify(p.slug) : slugify(p.name),
        sku: p.sku.trim(),
        type: p.type || 'single',
        category: p.category || 'Electronics & Gadgets',
        subCategory: p.subCategory || '',
        childCategory: p.childCategory || '',
        brand: p.brand || 'Nawadir Signature',
        price: Number(p.price || 0),
        oldPrice: Number(p.oldPrice || 0),
        stock: Number(p.stock || 0),
        rating: 5.0,
        reviewsCount: 0,
        isDeal: !!p.isDeal,
        isFeatured: p.isFeatured !== false,
        active: p.active !== false,
        digitalUrl: p.digitalUrl || '',
        image: p.image || (Array.isArray(p.images) && p.images[0]) || svgThumb(p.name, '#0D7A3E', '#064E3B', '📦'),
        images: Array.isArray(p.images) && p.images.length ? p.images : (p.image ? [p.image] : []),
        description: p.description || '',
        specs: p.specs || '',
        variants: Array.isArray(p.variants) ? p.variants : []
      };
      state.products.unshift(newProd);
      addLog(state, admin.email, `Added product "${newProd.name}" (${newProd.sku})`);
      await saveState(env, state);
      return respond({ ok: true, product: newProd });
    }

    if (path === 'admin/products' && method === 'PUT') {
      const idx = state.products.findIndex((x) => x.id === body.id);
      if (idx === -1) return respond({ ok: false, error: 'Product not found' }, 404);
      const nameNorm = String(body.name || state.products[idx].name).trim().toLowerCase();
      const skuNorm = String(body.sku || state.products[idx].sku).trim().toLowerCase();
      if (state.products.some((x) => x.id !== body.id && x.name.trim().toLowerCase() === nameNorm)) {
        return respond({ ok: false, error: `Duplicate Product Name: "${body.name}"` }, 409);
      }
      if (state.products.some((x) => x.id !== body.id && x.sku.trim().toLowerCase() === skuNorm)) {
        return respond({ ok: false, error: `Duplicate SKU: "${body.sku}"` }, 409);
      }
      state.products[idx] = { ...state.products[idx], ...body };
      addLog(state, admin.email, `Updated product "${state.products[idx].name}"`);
      await saveState(env, state);
      return respond({ ok: true, product: state.products[idx] });
    }

    if (path === 'admin/products' && method === 'DELETE') {
      const delPid = body.id || url.searchParams.get('id'); state.products = state.products.filter((x) => x.id !== delPid);
      addLog(state, admin.email, `Deleted product ${body.id}`);
      await saveState(env, state);
      return respond({ ok: true });
    }

    // Generic Collection CRUD (categories, brands, variants, banners, popups, vouchers, deliveryAreas, paymentMethods, admins, workers, workHistory)
    const collections = ['categories', 'brands', 'variants', 'banners', 'ads', 'landingPages', 'popups', 'vouchers', 'deliveryAreas', 'paymentMethods', 'admins', 'workers', 'workHistory', 'expenses', 'blockedNumbers', 'blockedIps', 'oldBlocks'];
    for (const col of collections) {
      if (path === `admin/${col}`) {
        state[col] = state[col] || [];
        if (method === 'POST') {
          const item = { id: col.slice(0, 3) + '_' + Date.now(), active: true, ...body };
          state[col].unshift(item);
          addLog(state, admin.email, `Added item to ${col}`);
          await saveState(env, state);
          return respond({ ok: true, item });
        }
        if (method === 'PUT') {
          const idx = state[col].findIndex((x) => x.id === body.id);
          if (idx > -1) state[col][idx] = { ...state[col][idx], ...body };
          addLog(state, admin.email, `Updated item in ${col}`);
          await saveState(env, state);
          return respond({ ok: true });
        }
        if (method === 'DELETE') {
          const delCid = body.id || url.searchParams.get('id'); state[col] = state[col].filter((x) => x.id !== delCid);
          addLog(state, admin.email, `Deleted item from ${col}`);
          await saveState(env, state);
          return respond({ ok: true });
        }
      }
    }

    // Orders, Incomplete Orders, Custom Orders, Customers, Reviews
    if (path === 'admin/orders' && method === 'POST') {
      const { customerName, phone, email, deliveryArea, deliveryFee, address, paymentMethod, txId, paymentStatus, status, items, discount, couponCode, isCustomOrder } = body;
      if (!customerName || !phone || !address || !Array.isArray(items) || !items.length) {
        return respond({ ok: false, error: 'Customer name, phone, address and items required' }, 400);
      }
      const areaObj = (state.deliveryAreas || []).find((d) => d.name === deliveryArea);
      const fee = deliveryFee !== undefined ? Number(deliveryFee) : (areaObj ? Number(areaObj.fee) : 90);
      const subtotal = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);
      const disc = Number(discount || 0);
      const total = Math.max(0, subtotal - disc + fee);
      const orderId = (isCustomOrder ? 'NWC-' : 'NW-') + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
      const newOrder = {
        id: orderId,
        customerName,
        phone,
        email: email || '',
        source: isCustomOrder ? 'Custom Order' : (body.source || 'Admin Panel Order'),
        deliveryArea: deliveryArea || (areaObj ? areaObj.name : 'In Dhaka'),
        deliveryFee: fee,
        address,
        paymentMethod: paymentMethod || 'Cash On Delivery',
        txId: txId || '',
        paymentStatus: paymentStatus || 'Unpaid',
        status: status || 'Confirmed',
        items,
        subtotal,
        discount: disc,
        couponCode: couponCode || '',
        total,
        isCustomOrder: !!isCustomOrder,
        digitalApproved: ['Confirmed', 'Processing', 'Shipped', 'Delivered'].includes(status) || String(paymentStatus || '').toLowerCase() === 'paid',
        createdAt: new Date().toISOString()
      };
      state.orders.unshift(newOrder);
      items.forEach((it) => {
        const pr = state.products.find((p) => p.id === it.productId);
        if (pr && pr.type !== 'digital') {
          pr.stock = Math.max(0, Number(pr.stock || 0) - Number(it.qty || 1));
        }
      });
      addLog(state, admin.email, `Admin created order ${orderId} (৳${total})`);
      await saveState(env, state);
      return respond({ ok: true, order: newOrder });
    }
    if (path === 'admin/orders' && method === 'PUT') {
      const idx = state.orders.findIndex((o) => o.id === body.id);
      if (idx > -1) {
        state.orders[idx] = { ...state.orders[idx], ...body };
        addLog(state, admin.email, `Updated Order ${body.id} -> ${state.orders[idx].status}`);
        await saveState(env, state);
      }
      return respond({ ok: true });
    }
    if (path === 'admin/orders' && method === 'DELETE') {
      const delOid = body.id || url.searchParams.get('id'); state.orders = state.orders.filter((o) => o.id !== delOid);
      addLog(state, admin.email, `Deleted Order ${body.id}`);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/incompleteOrders' && method === 'PUT') {
      const idx = (state.incompleteOrders || []).findIndex((o) => o.id === body.id);
      if (idx > -1) state.incompleteOrders[idx] = { ...state.incompleteOrders[idx], ...body };
      await saveState(env, state);
      return respond({ ok: true });
    }
    if (path === 'admin/incompleteOrders/convert' && method === 'POST') {
      const inc = (state.incompleteOrders || []).find((o) => o.id === body.id);
      if (!inc) return respond({ ok: false, error: 'Incomplete order not found' }, 404);
      const items = Array.isArray(inc.items) && inc.items.length ? inc.items : [];
      const subtotal = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0) || Number(inc.subtotal || 0);
      const areaObj = (state.deliveryAreas || []).find((d) => d.name === inc.deliveryArea);
      const fee = areaObj ? Number(areaObj.fee) : 90;
      const orderId = 'NW-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
      const newOrder = {
        id: orderId,
        customerName: inc.customerName || 'Guest Customer',
        phone: inc.phone || '',
        email: inc.email || '',
        source: 'Incomplete Order',
        deliveryArea: inc.deliveryArea || 'In Dhaka',
        deliveryFee: fee,
        address: inc.address || 'Not Provided',
        paymentMethod: 'Cash On Delivery',
        txId: '',
        paymentStatus: 'Unpaid',
        status: 'Pending',
        items,
        subtotal,
        discount: 0,
        total: subtotal + fee,
        createdAt: new Date().toISOString()
      };
      state.orders.unshift(newOrder);
      const delIncId = body.id || url.searchParams.get('id'); state.incompleteOrders = (state.incompleteOrders || []).filter((o) => o.id !== delIncId);
      addLog(state, admin.email, `Converted incomplete order ${inc.id} -> ${orderId}`);
      await saveState(env, state);
      return respond({ ok: true, order: newOrder });
    }
    if (path === 'admin/incompleteOrders' && method === 'DELETE') {
      const delIncId = body.id || url.searchParams.get('id'); state.incompleteOrders = (state.incompleteOrders || []).filter((o) => o.id !== delIncId);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/customOrders' && method === 'PUT') {
      const idx = (state.customOrders || []).findIndex((o) => o.id === body.id);
      if (idx > -1) state.customOrders[idx] = { ...state.customOrders[idx], ...body };
      await saveState(env, state);
      return respond({ ok: true });
    }
    if (path === 'admin/customOrders' && method === 'DELETE') {
      const delCoId = body.id || url.searchParams.get('id'); state.customOrders = (state.customOrders || []).filter((o) => o.id !== delCoId);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/customers' && method === 'PUT') {
      const idx = (state.customers || []).findIndex((c) => c.id === body.id);
      if (idx > -1) {
        const next = { ...state.customers[idx], ...body };
        if (body.status !== undefined) next.active = body.status !== 'Blocked';
        else if (body.active !== undefined) next.status = body.active === false ? 'Blocked' : 'Active';
        state.customers[idx] = next;
        addLog(state, admin.email, `Updated Customer ${next.name || body.id} (${next.status || (next.active ? 'Active' : 'Blocked')})`);
      }
      await saveState(env, state);
      return respond({ ok: true });
    }
    if (path === 'admin/customers' && method === 'DELETE') {
      const delCustId = body.id || url.searchParams.get('id'); state.customers = (state.customers || []).filter((c) => c.id !== delCustId);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/reviews' && method === 'PUT') {
      const idx = (state.reviews || []).findIndex((r) => r.id === body.id);
      if (idx > -1) state.reviews[idx] = { ...state.reviews[idx], ...body };
      await saveState(env, state);
      return respond({ ok: true });
    }
    if (path === 'admin/reviews' && method === 'DELETE') {
      const delRevId = body.id || url.searchParams.get('id'); state.reviews = (state.reviews || []).filter((r) => r.id !== delRevId);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/settings' && method === 'PUT') {
      const mergedSocial = { ...(state.siteSettings?.socialLinks || {}), ...(body.socialLinks || {}) };
      const mergedName = (body.name || body.siteName || state.siteSettings?.name || 'NAWADIR BD').trim();
      state.siteSettings = {
        ...(state.siteSettings || {}),
        ...body,
        name: mergedName,
        siteName: mergedName,
        socialLinks: mergedSocial
      };
      addLog(state, admin.email, 'Updated site settings');
      await saveState(env, state);
      return respond({ ok: true, siteSettings: state.siteSettings });
    }

    // Single order lookup for Admin-Only Parcel Voucher Print
    if (path === 'admin/order' && method === 'GET') {
      const id = (url.searchParams.get('id') || '').trim().toLowerCase();
      const order = (state.orders || []).find((o) => String(o.id || '').toLowerCase() === id);
      if (!order) return respond({ ok: false, error: 'Order not found' }, 404);
      return respond({ ok: true, order, siteSettings: state.siteSettings });
    }

    // Admin Live Support
    if (path === 'admin/support/conversations' && method === 'GET') {
      state.supportMessages = state.supportMessages || [];
      const map = new Map();
      state.supportMessages.forEach((m) => {
        const key = String(m.customerEmail || '').toLowerCase();
        if (!key) return;
        if (!map.has(key)) {
          map.set(key, {
            customerEmail: key,
            customerName: m.customerName || key,
            customerPhone: m.customerPhone || '',
            messages: [],
            unreadCount: 0,
            lastMessageAt: m.createdAt
          });
        }
        const conv = map.get(key);
        conv.messages.push(m);
        if (m.sender === 'customer' && m.status === 'sent') conv.unreadCount++;
        if (m.createdAt > conv.lastMessageAt) conv.lastMessageAt = m.createdAt;
      });
      const conversations = Array.from(map.values()).map((c) => {
        const cust = (state.customers || []).find((cu) => cu.email && cu.email.toLowerCase() === c.customerEmail);
        return {
          ...c,
          customerId: cust ? cust.id : '',
          blocked: cust ? (cust.active === false || cust.status === 'Blocked') : false
        };
      }).sort((a, b) => (b.lastMessageAt || '').localeCompare(a.lastMessageAt || ''));
      return respond({ ok: true, conversations });
    }

    if (path === 'admin/support/reply' && method === 'POST') {
      const targetEmail = String(body.customerEmail || '').trim().toLowerCase();
      if (!targetEmail) return respond({ ok: false, error: 'Customer email required' }, 400);
      const text = String(body.text || '').trim();
      const image = String(body.image || '').trim();
      const productLink = String(body.productLink || '').trim();
      const productName = String(body.productName || '').trim();
      const productPrice = body.productPrice !== undefined && body.productPrice !== '' ? Number(body.productPrice) : null;
      if (!text && !image && !productLink && !productName) {
        return respond({ ok: false, error: 'Reply content required' }, 400);
      }
      state.supportMessages = state.supportMessages || [];
      // Mark customer's previous messages as read when admin replies
      state.supportMessages.forEach((m) => {
        if (m.customerEmail === targetEmail && m.sender === 'customer' && m.status !== 'rejected') {
          m.status = 'read';
        }
      });
      const msg = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        customerEmail: targetEmail,
        customerName: body.customerName || targetEmail,
        sender: 'admin',
        adminName: admin.name || 'Admin',
        text,
        image,
        productLink,
        productName,
        productPrice,
        status: 'sent',
        createdAt: new Date().toISOString()
      };
      state.supportMessages.push(msg);
      if (state.supportMessages.length > 1000) state.supportMessages = state.supportMessages.slice(-1000);
      await saveState(env, state);
      return respond({ ok: true, message: msg });
    }

    if (path === 'admin/support/status' && method === 'PUT') {
      const allowed = ['sent', 'seen', 'read', 'rejected'];
      const status = String(body.status || '').toLowerCase();
      if (!allowed.includes(status)) return respond({ ok: false, error: 'Invalid status' }, 400);
      state.supportMessages = state.supportMessages || [];
      if (body.id) {
        const msg = state.supportMessages.find((m) => m.id === body.id);
        if (msg) msg.status = status;
      } else if (body.customerEmail) {
        const em = String(body.customerEmail).toLowerCase();
        state.supportMessages.forEach((m) => {
          if (m.customerEmail === em && m.sender === 'customer' && m.status !== 'rejected') {
            m.status = status;
          }
        });
      }
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/support/message' && method === 'DELETE') {
      const delId = body.id || url.searchParams.get('id');
      if (!delId) return respond({ ok: false, error: 'Message ID required' }, 400);
      state.supportMessages = (state.supportMessages || []).filter((m) => m.id !== delId);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/support/conversation' && method === 'DELETE') {
      const targetEmail = String(body.customerEmail || url.searchParams.get('email') || '').trim().toLowerCase();
      if (!targetEmail) return respond({ ok: false, error: 'Customer email required' }, 400);
      state.supportMessages = (state.supportMessages || []).filter((m) => String(m.customerEmail || '').toLowerCase() !== targetEmail);
      await saveState(env, state);
      return respond({ ok: true });
    }

    if (path === 'admin/support/block' && method === 'POST') {
      const targetEmail = String(body.customerEmail || '').trim().toLowerCase();
      const targetPhone = normalizeBdPhone(body.customerPhone || '');
      const shouldBlock = body.block !== false;
      state.customers = state.customers || [];
      let cust = state.customers.find((c) => targetEmail && c.email && c.email.toLowerCase() === targetEmail);
      if (cust) {
        cust.active = !shouldBlock;
        cust.status = shouldBlock ? 'Blocked' : 'Active';
      }
      if (shouldBlock && targetPhone) {
        state.blockedNumbers = state.blockedNumbers || [];
        if (!state.blockedNumbers.some((b) => normalizeBdPhone(b.phone) === targetPhone)) {
          state.blockedNumbers.unshift({
            id: 'blk_' + Date.now(),
            phone: body.customerPhone,
            reason: body.reason || 'Blocked from Live Support',
            active: true,
            createdAt: new Date().toISOString()
          });
        }
      }
      addLog(state, admin.email, `${shouldBlock ? 'Blocked' : 'Unblocked'} customer ${targetEmail || targetPhone} from Live Support`);
      await saveState(env, state);
      return respond({ ok: true, blocked: shouldBlock });
    }

    if (path === 'admin/logs' && method === 'DELETE') {
      state.logs = [];
      await saveState(env, state);
      return respond({ ok: true });
    }
  }

  // ---------- DEVELOPER CONTACT FORM ----------
  if (path === 'developer/contact' && method === 'POST') {
    const { name, email, phone, subject, message } = body;
    if (!name || !message || (!email && !phone)) {
      return respond({ ok: false, error: 'নাম, যোগাযোগের মাধ্যম (ইমেইল বা ফোন) এবং বার্তা দেওয়া আবশ্যক।' }, 400);
    }
    const safeName = String(name).trim().slice(0, 120);
    const safeEmail = String(email || '').trim().slice(0, 160);
    const safePhone = String(phone || '').trim().slice(0, 40);
    const safeSub = String(subject || 'New Inquiry from Developer Page').trim().slice(0, 160);
    const safeMsg = String(message).trim().slice(0, 3000);
    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#0B1120;color:#fff;padding:18px 22px;">
          <h2 style="margin:0;color:#10B981;">Developer Page Inquiry</h2>
          <p style="margin:4px 0 0;font-size:13px;color:#94A3B8;">From NAWADIR BD — Developer Profile</p>
        </div>
        <div style="padding:20px 22px;color:#0F172A;">
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail || 'Not provided'}</p>
          <p><strong>Phone:</strong> ${safePhone || 'Not provided'}</p>
          <p><strong>Subject:</strong> ${safeSub}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:14px 0;" />
          <p style="white-space:pre-line;line-height:1.6;">${safeMsg}</p>
        </div>
      </div>`;
    state.developerMessages = state.developerMessages || [];
    state.developerMessages.unshift({
      id: 'DEV-' + Date.now(),
      name: safeName,
      email: safeEmail,
      phone: safePhone,
      subject: safeSub,
      message: safeMsg,
      createdAt: new Date().toISOString()
    });
    const devTarget = (env && env.DEVELOPER_EMAIL) ? env.DEVELOPER_EMAIL : 'jainal.dcitbd@gmail.com';
    const mailRes = await sendEmailNotification(devTarget, `[Developer Contact] ${safeSub} — ${safeName}`, htmlBody, env, safeEmail || '');
    addLog(state, safeName, `Sent developer contact message to ${devTarget} (${safeSub})`);
    await saveState(env, state);
    return respond({
      ok: true,
      emailSent: Boolean(mailRes && mailRes.sent),
      message: (mailRes && mailRes.sent)
        ? 'আপনার বার্তাটি সফলভাবে jainal.dcitbd@gmail.com ইমেইলে পাঠানো হয়েছে!'
        : 'আপনার বার্তাটি সফলভাবে সংরক্ষিত হয়েছে! সরাসরি ইমেইলে পাঠাতে চাইলে Open Email App বাটনে ক্লিক করুন।'
    });
  }

  return respond({ ok: false, error: 'Endpoint not found' }, 404);
}
