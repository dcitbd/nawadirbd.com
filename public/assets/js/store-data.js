/**
 * Smart Product Auto-Fill Dictionary for Admin Product Upload
 * Automatically fills Category, Sub-category, Child-category, Description, Specifications, Slug, and SKU
 */
const SMART_PRODUCT_RULES = [
  {
    keywords: ['headphone', 'earphone', 'earbud', 'airpod', 'headset', 'speaker'],
    category: 'Electronics & Gadgets',
    subCategory: 'Audio & Headphones',
    childCategory: 'Wireless Headphones',
    prefix: 'NW-HD',
    description: 'High-definition wireless audio device featuring deep bass, crystal-clear microphone, ergonomic fit, and long-lasting battery backup.',
    specs: 'Connectivity: Bluetooth 5.3 | Driver: 40mm Dynamic | Battery: 40-80 Hours | Port: USB-C Fast Charge'
  },
  {
    keywords: ['watch', 'smartwatch', 'band', 'amoled'],
    category: 'Electronics & Gadgets',
    subCategory: 'Smart Watches',
    childCategory: 'AMOLED Watch',
    prefix: 'NW-SW',
    description: 'Premium smart wearable with crisp AMOLED display, Bluetooth calling, 24/7 health & fitness tracking, and water-resistant build.',
    specs: 'Display: 1.43" AMOLED | Battery: 7-10 Days | Sensors: Heart Rate, SpO2 | Rating: IP68 Waterproof'
  },
  {
    keywords: ['phone', 'smartphone', 'mobile', 'iphone', 'galaxy', 'redmi'],
    category: 'Electronics & Gadgets',
    subCategory: 'Smartphones',
    childCategory: 'Wireless Headphones',
    prefix: 'NW-PH',
    description: 'Official flagship smartphone with vibrant high-refresh display, pro-grade multi-lens camera, and all-day fast-charging battery.',
    specs: 'Display: 6.6" 120Hz AMOLED | RAM/ROM: 8GB/128GB | Camera: 50MP OIS | Battery: 5000mAh'
  },
  {
    keywords: ['serum', 'cream', 'facewash', 'cleanser', 'grooming', 'trimmer', 'perfume', 'fragrance'],
    category: "Men's Grooming",
    subCategory: 'Skincare',
    childCategory: 'Face Serum',
    prefix: 'NW-GR',
    description: 'Authentic dermatologically tested grooming & skincare formula for fresh, clear, and confident everyday care.',
    specs: 'Type: Original Imported | Suitability: All Skin Types | Shelf Life: 24 Months | Packaging: Sealed Box'
  },
  {
    keywords: ['makeup', 'lipstick', 'foundation', 'mascara', 'eyeshadow', 'beauty', 'gloss'],
    category: "Women's Beauty",
    subCategory: 'Makeup',
    childCategory: 'Lipstick & Gloss',
    prefix: 'NW-MK',
    description: 'Long-wear, skin-friendly luxury beauty & cosmetics product designed for vibrant, smudge-proof finish all day.',
    specs: 'Finish: Matte & Velvet | Formula: Paraben-Free | Origin: Imported | Packaging: Gift Ready'
  },
  {
    keywords: ['coffee', 'blender', 'kettle', 'chair', 'table', 'lamp', 'kitchen', 'home', 'sofa'],
    category: 'Home & Outdoor',
    subCategory: 'Kitchen Appliances',
    childCategory: 'Coffee Maker',
    prefix: 'NW-HM',
    description: 'Modern home & lifestyle essential crafted with durable materials for everyday convenience and stylish interiors.',
    specs: 'Build: Heavy-Duty Grade | Warranty: 1 Year Service | Energy Rating: Eco Efficient'
  },
  {
    keywords: ['ebook', 'e-book', 'pdf', 'software', 'license', 'course', 'digital', 'key'],
    category: 'Digital Products',
    subCategory: 'E-Books & Courses',
    childCategory: 'PDF Guide',
    prefix: 'NW-DG',
    type: 'digital',
    description: 'Instant digital download item delivered immediately after order confirmation with lifetime access.',
    specs: 'Delivery: Instant Digital Link | Format: PDF / License Key | Access: Lifetime'
  }
];

function matchSmartProductMeta(name) {
  const lower = String(name || '').toLowerCase();
  for (const rule of SMART_PRODUCT_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule;
    }
  }
  return null;
}

function generateSlug(str) {
  return String(str || '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}

function generateAutoSku(prefix = 'NW-PR') {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}
