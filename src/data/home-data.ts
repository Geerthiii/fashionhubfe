export type CategoryId = 'all' | 'silk' | 'cotton' | 'designer' | 'wedding' | 'collections';

export type HeroSlide = {
  id: string;
  eyebrow: string;
  titleTop: string;
  titleAccent: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
};

export type CollectionItem = {
  id: string;
  name: string;
  description: string;
  image: string;
  category: CategoryId;
  countLabel: string;
};

export type ProductItem = {
  id: string;
  sku: string;
  name: string;
  price: number;
  mrp: number;
  discountLabel: string;
  badge?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  image: string;
  gallery?: string[];
  category: Exclude<CategoryId, 'all' | 'collections'>;
  collection: string;
  fabric: string;
  weave: string;
  occasion: string;
  texture: string;
  colorOptions: string[];
  care: string;
  description: string;
  stock: number;
  rating: number;
  reviewCount: number;
};

export type ColorSwatch = {
  id: string;
  name: string;
  hex: string;
  tint: string;
};

export type CartItem = {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  variantLabel?: string;
};

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export type AddressItem = {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  label?: string;
};

export type OrderItemRecord = {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  paymentMethod: 'COD' | 'ONLINE';
  paymentStatus: 'Pending on Delivery' | 'Paid' | 'Coming Soon';
  shippingAddress: AddressItem;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  joinedAt: string;
  addresses: AddressItem[];
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'New' | 'Reviewed';
};

export const PHOTOS = {
  hero: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1800&q=88',
  red: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=950&q=86',
  gold: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=950&q=86',
  green: 'https://images.unsplash.com/photo-1605763240000-7e93b172d754?auto=format&fit=crop&w=950&q=86',
  model: 'https://images.unsplash.com/photo-1583391733981-8498408a9d66?auto=format&fit=crop&w=1050&q=86',
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'heritage',
    eyebrow: 'FASHIONHUB SILK EDIT',
    titleTop: 'THE BEAUTY OF',
    titleAccent: 'TRADITION',
    subtitle: 'Discover the timeless elegance of authentic Indian silk sarees.',
    ctaLabel: 'Shop Collection',
    image: PHOTOS.hero,
  },
  {
    id: 'kanchipuram',
    eyebrow: 'ROYAL WEAVES',
    titleTop: 'WOVEN IN PURE',
    titleAccent: 'HERITAGE',
    subtitle: 'Handpicked Kanchipuram and Banarasi drapes crafted for grand celebrations.',
    ctaLabel: 'Explore Silks',
    image: PHOTOS.red,
  },
  {
    id: 'bridal',
    eyebrow: 'THE BRIDAL EDIT',
    titleTop: 'GRACE FOR YOUR',
    titleAccent: 'SPECIAL DAY',
    subtitle: 'Lustrous zari borders and heirloom textures curated for treasured moments.',
    ctaLabel: 'View Bridal Edit',
    image: PHOTOS.model,
  },
];

export const FEATURED_PRODUCT: ProductItem = {
  id: 'featured-royal-silk',
  sku: 'FH-KNC-001',
  name: 'Royal Heritage Kanchipuram Silk Saree',
  price: 8499,
  mrp: 10999,
  discountLabel: '23% OFF',
  badge: 'FEATURED',
  badgeColor: '#670A1F',
  badgeTextColor: '#FFFFFF',
  image: PHOTOS.red,
  gallery: [PHOTOS.red, PHOTOS.model, PHOTOS.hero, PHOTOS.gold],
  category: 'silk',
  collection: 'Kanchipuram Silk',
  fabric: 'Pure Silk',
  weave: 'Traditional Zari',
  occasion: 'Wedding, Festive',
  texture: 'Rich & Lustrous',
  colorOptions: ['Royal Maroon', 'Antique Gold', 'Rose Pink'],
  care: 'Dry clean only. Store folded in a breathable muslin cloth away from direct sunlight.',
  description:
    'Woven by master artisans in Kanchipuram, this luminous mulberry silk saree pairs deep festive hues with an intricately bordered antique gold zari pallu and matching unstitched blouse piece.',
  stock: 14,
  rating: 4.9,
  reviewCount: 128,
};

export const COLLECTIONS: CollectionItem[] = [
  {
    id: 'kanchipuram',
    name: 'Kanchipuram Silk',
    description: 'Rich tradition, timeless weaves.',
    image: PHOTOS.red,
    category: 'silk',
    countLabel: '48+ Styles',
  },
  {
    id: 'banarasi',
    name: 'Banarasi Silk',
    description: 'Royal weaves, elegant charm.',
    image: PHOTOS.green,
    category: 'designer',
    countLabel: '36+ Styles',
  },
  {
    id: 'mysore',
    name: 'Mysore Silk',
    description: 'Pure silk, effortless grace.',
    image: PHOTOS.gold,
    category: 'cotton',
    countLabel: '29+ Styles',
  },
  {
    id: 'bridal',
    name: 'Bridal Sarees',
    description: 'Grand drapes for your special day.',
    image: PHOTOS.hero,
    category: 'wedding',
    countLabel: '24+ Styles',
  },
  {
    id: 'cotton-heritage',
    name: 'Cotton Heritage',
    description: 'Breathable everyday elegance.',
    image: PHOTOS.model,
    category: 'cotton',
    countLabel: '32+ Styles',
  },
  {
    id: 'festive-designer',
    name: 'Festive Designer',
    description: 'Modern palettes, heirloom craft.',
    image: PHOTOS.gold,
    category: 'designer',
    countLabel: '41+ Styles',
  },
];

export const LOOKBOOK_ITEMS = [
  { id: 'featured-royal-silk', name: 'Royal Purple Kanchipuram', price: 8499, image: PHOTOS.model },
  { id: 'kanchi-traditional', name: 'Crimson Zari Silk', price: 8499, image: PHOTOS.red },
  { id: 'banarasi-elegant', name: 'Golden Mustard Silk', price: 15999, image: PHOTOS.gold },
  { id: 'mysore-classic', name: 'Emerald Banarasi Silk', price: 5499, image: PHOTOS.green },
];

export const LOOK_SWATCHES: ColorSwatch[] = [
  { id: 'maroon', name: 'Royal Maroon', hex: '#6E0A21', tint: 'rgba(110, 10, 33, 0.14)' },
  { id: 'rose', name: 'Rose Pink', hex: '#E85D88', tint: 'rgba(232, 93, 136, 0.14)' },
  { id: 'emerald', name: 'Emerald Green', hex: '#0F764A', tint: 'rgba(15, 118, 74, 0.16)' },
  { id: 'gold', name: 'Antique Gold', hex: '#C68A12', tint: 'rgba(198, 138, 18, 0.16)' },
  { id: 'ivory', name: 'Ivory Cream', hex: '#F1E3C7', tint: 'rgba(241, 227, 199, 0.18)' },
];

export const COMPARISON_ROWS = [
  {
    feature: 'Fabric',
    fashionHub: 'Authentic silk & quality fabrics',
    alternative: 'Varies by product',
  },
  {
    feature: 'Design',
    fashionHub: 'Curated traditional & modern designs',
    alternative: 'Limited design options',
  },
  {
    feature: 'Zari Detailing',
    fashionHub: 'Elegant & detailed zari work',
    alternative: 'Basic zari patterns',
  },
  {
    feature: 'Occasion Suitability',
    fashionHub: 'Weddings, festivals & special events',
    alternative: 'General use',
  },
  {
    feature: 'Care Instructions',
    fashionHub: 'Recommended care guidance provided',
    alternative: 'May vary',
  },
  {
    feature: 'Product Specifications',
    fashionHub: 'Clear fabric & weave details',
    alternative: 'Often not specified',
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'kanchi-traditional',
    sku: 'FH-KNC-102',
    name: 'Traditional Kanchi Silk Saree',
    price: 8499,
    mrp: 11499,
    discountLabel: '26% OFF',
    badge: 'NEW ARRIVAL',
    badgeColor: '#A81B2C',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.red,
    gallery: [PHOTOS.red, PHOTOS.hero, PHOTOS.model],
    category: 'silk',
    collection: 'Kanchipuram Silk',
    fabric: 'Pure Kanchipuram Silk',
    weave: 'Temple Border Zari',
    occasion: 'Wedding, Festive',
    texture: 'Rich & Structured',
    colorOptions: ['Crimson Maroon', 'Antique Gold', 'Deep Plum'],
    care: 'Dry clean only. Keep wrapped in cotton muslin.',
    description:
      'Classic temple-border Kanchipuram weave with heirloom motifs along the body and a richly woven pallu built for celebratory drape.',
    stock: 18,
    rating: 4.8,
    reviewCount: 94,
  },
  {
    id: 'banarasi-elegant',
    sku: 'FH-BNR-204',
    name: 'Elegant Banarasi Saree',
    price: 15999,
    mrp: 18999,
    discountLabel: '16% OFF',
    badge: 'BESTSELLER',
    badgeColor: '#D9A11A',
    badgeTextColor: '#2B1B04',
    image: PHOTOS.gold,
    gallery: [PHOTOS.gold, PHOTOS.red, PHOTOS.hero],
    category: 'designer',
    collection: 'Banarasi Silk',
    fabric: 'Banarasi Katan Silk',
    weave: 'Handwoven Brocade',
    occasion: 'Reception, Festive',
    texture: 'Smooth & Regal',
    colorOptions: ['Mustard Gold', 'Champagne', 'Bronze'],
    care: 'Professional dry clean recommended. Avoid direct perfume spray on zari.',
    description:
      'Luminous golden Banarasi katan silk featuring intricate floral jaal brocade crafted with fine metallic threads for reception evenings.',
    stock: 9,
    rating: 4.9,
    reviewCount: 142,
  },
  {
    id: 'wedding-exclusive',
    sku: 'FH-BRD-301',
    name: 'Premium Wedding Collection',
    price: 12999,
    mrp: 16999,
    discountLabel: '24% OFF',
    badge: 'EXCLUSIVE',
    badgeColor: '#670A1F',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.hero,
    gallery: [PHOTOS.hero, PHOTOS.red, PHOTOS.model],
    category: 'wedding',
    collection: 'Bridal Sarees',
    fabric: 'Bridal Silk Blend',
    weave: 'Royal Zari Pallu',
    occasion: 'Bridal, Muhurtham',
    texture: 'Plush & Luminous',
    colorOptions: ['Bridal Crimson', 'Rose Gold', 'Wine Maroon'],
    care: 'Dry clean only. Refold periodically along opposite creases.',
    description:
      'Statement bridal saree adorned with a grand zari pallu and shimmering border designed to capture the magic of your muhurtham.',
    stock: 6,
    rating: 5.0,
    reviewCount: 78,
  },
  {
    id: 'mysore-classic',
    sku: 'FH-MYS-405',
    name: 'Classic Mysore Silk Saree',
    price: 5499,
    mrp: 6999,
    discountLabel: '21% OFF',
    badge: 'SALE',
    badgeColor: '#C92C33',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.green,
    gallery: [PHOTOS.green, PHOTOS.model, PHOTOS.gold],
    category: 'cotton',
    collection: 'Mysore Silk',
    fabric: 'Soft Silk Cotton',
    weave: 'Minimal Gold Border',
    occasion: 'Day Wear, Festive',
    texture: 'Featherlight & Soft',
    colorOptions: ['Emerald Green', 'Peacock Teal', 'Ivory'],
    care: 'Gentle dry clean or soft hand wash in cold water.',
    description:
      'Breathable silk-cotton drape combining understated elegance with a delicate gold kasavu border ideal for daytime celebrations.',
    stock: 22,
    rating: 4.7,
    reviewCount: 63,
  },
  {
    id: 'kanchi-emerald-zari',
    sku: 'FH-KNC-109',
    name: 'Emerald Zari Bridal Silk',
    price: 11499,
    mrp: 14999,
    discountLabel: '23% OFF',
    badge: 'TRENDING',
    badgeColor: '#0F764A',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.green,
    gallery: [PHOTOS.green, PHOTOS.hero, PHOTOS.red],
    category: 'silk',
    collection: 'Kanchipuram Silk',
    fabric: 'Pure Mulberry Silk',
    weave: 'Korvai Contrast Border',
    occasion: 'Wedding, Reception',
    texture: 'Crisp & Lustrous',
    colorOptions: ['Emerald Green', 'Bottle Green', 'Gold'],
    care: 'Dry clean only. Store in breathable garment bag.',
    description:
      'Deep emerald silk woven with classic Korvai gold motifs that shimmer effortlessly under festive lighting.',
    stock: 11,
    rating: 4.8,
    reviewCount: 51,
  },
  {
    id: 'cotton-handloom-ivory',
    sku: 'FH-CTN-512',
    name: 'Handloom Soft Cotton Saree',
    price: 2499,
    mrp: 3299,
    discountLabel: '24% OFF',
    badge: 'COMFORT',
    badgeColor: '#8D6933',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.model,
    gallery: [PHOTOS.model, PHOTOS.gold, PHOTOS.green],
    category: 'cotton',
    collection: 'Cotton Heritage',
    fabric: 'Combed Handloom Cotton',
    weave: 'Subtle Zari Selvedge',
    occasion: 'Office, Casual Festive',
    texture: 'Airy & Soft',
    colorOptions: ['Ivory Cream', 'Dusty Rose', 'Sage'],
    care: 'Hand wash separately in cold water with mild detergent.',
    description:
      'Feather-soft handloom cotton saree crafted for warm-weather grace with refined minimal zari edging.',
    stock: 30,
    rating: 4.6,
    reviewCount: 84,
  },
  {
    id: 'designer-rose-organza',
    sku: 'FH-DSG-603',
    name: 'Rosewood Designer Silk Saree',
    price: 9299,
    mrp: 11999,
    discountLabel: '23% OFF',
    badge: 'LIMITED',
    badgeColor: '#7A172B',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.model,
    gallery: [PHOTOS.model, PHOTOS.red, PHOTOS.hero],
    category: 'designer',
    collection: 'Festive Designer',
    fabric: 'Silk Organza Blend',
    weave: 'Scallop Embroidery',
    occasion: 'Party, Engagement',
    texture: 'Fluid & Sheer',
    colorOptions: ['Rosewood', 'Blush Pink', 'Wine'],
    care: 'Dry clean only. Low steam on reverse side.',
    description:
      'Contemporary festive drape finished with delicate zari scalloped borders and effortless modern silhouette.',
    stock: 4,
    rating: 4.9,
    reviewCount: 42,
  },
  {
    id: 'bridal-muhurtham-gold',
    sku: 'FH-BRD-308',
    name: 'Golden Muhurtham Bridal Saree',
    price: 18499,
    mrp: 22999,
    discountLabel: '20% OFF',
    badge: 'LUXE',
    badgeColor: '#D9A11A',
    badgeTextColor: '#2B1B04',
    image: PHOTOS.gold,
    gallery: [PHOTOS.gold, PHOTOS.hero, PHOTOS.red],
    category: 'wedding',
    collection: 'Bridal Sarees',
    fabric: 'Pure Kanchipuram Tissue Silk',
    weave: 'Grand Bridal Brocade',
    occasion: 'Wedding Muhurtham',
    texture: 'Opulent & Gleaming',
    colorOptions: ['Antique Gold', 'Temple Red', 'Ivory Gold'],
    care: 'Dry clean only. Store separately in acid-free tissue.',
    description:
      'Heirloom bridal tissue silk saree illuminated with rich gold zari work throughout the pleats and pallu.',
    stock: 3,
    rating: 5.0,
    reviewCount: 37,
  },
  {
    id: 'featured-royal-silk',
    sku: 'FH-KNC-001',
    name: 'Royal Heritage Kanchipuram Silk Saree',
    price: 8499,
    mrp: 10999,
    discountLabel: '23% OFF',
    badge: 'FEATURED',
    badgeColor: '#670A1F',
    badgeTextColor: '#FFFFFF',
    image: PHOTOS.red,
    gallery: [PHOTOS.red, PHOTOS.model, PHOTOS.hero, PHOTOS.gold],
    category: 'silk',
    collection: 'Kanchipuram Silk',
    fabric: 'Pure Silk',
    weave: 'Traditional Zari',
    occasion: 'Wedding, Festive',
    texture: 'Rich & Lustrous',
    colorOptions: ['Royal Maroon', 'Antique Gold', 'Rose Pink'],
    care: 'Dry clean only. Store folded in a breathable muslin cloth.',
    description:
      'Our signature featured saree in pure mulberry silk with traditional gold zari borders and grand festive drape.',
    stock: 14,
    rating: 4.9,
    reviewCount: 128,
  },
];

export const INITIAL_DEMO_USERS: UserProfile[] = [
  {
    id: 'user-admin',
    name: 'FashionHub Admin',
    email: 'admin@fashionhub.com',
    phone: '+91 98765 43210',
    role: 'admin',
    joinedAt: '2026-01-10',
    addresses: [
      {
        id: 'addr-admin-1',
        label: 'Flagship Studio',
        fullName: 'FashionHub Admin',
        phone: '+91 98765 43210',
        street: '42 Silk Heritage Road, T. Nagar',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600017',
      },
    ],
  },
  {
    id: 'user-customer',
    name: 'Priya Krishnan',
    email: 'priya@fashionhub.com',
    phone: '+91 98401 22334',
    role: 'customer',
    joinedAt: '2026-02-18',
    addresses: [
      {
        id: 'addr-cust-1',
        label: 'Home',
        fullName: 'Priya Krishnan',
        phone: '+91 98401 22334',
        street: '18 Lotus Avenue, RS Puram',
        city: 'Coimbatore',
        state: 'Tamil Nadu',
        pincode: '641002',
      },
    ],
  },
];

export const INITIAL_DEMO_ORDERS: OrderItemRecord[] = [
  {
    id: 'ord-1001',
    orderNumber: 'FH-2026-1001',
    createdAt: '2026-12-18',
    customerName: 'Priya Krishnan',
    customerEmail: 'priya@fashionhub.com',
    status: 'Delivered',
    paymentMethod: 'COD',
    paymentStatus: 'Paid',
    shippingAddress: {
      id: 'addr-cust-1',
      fullName: 'Priya Krishnan',
      phone: '+91 98401 22334',
      street: '18 Lotus Avenue, RS Puram',
      city: 'Coimbatore',
      state: 'Tamil Nadu',
      pincode: '641002',
    },
    items: [
      {
        key: 'kanchi-traditional',
        productId: 'kanchi-traditional',
        name: 'Traditional Kanchi Silk Saree',
        price: 8499,
        image: PHOTOS.red,
        quantity: 1,
        variantLabel: 'Colour: Crimson Maroon',
      },
    ],
    subtotal: 8499,
    discount: 0,
    shipping: 0,
    total: 8499,
  },
  {
    id: 'ord-1002',
    orderNumber: 'FH-2026-1002',
    createdAt: '2026-12-21',
    customerName: 'Ananya Sundaram',
    customerEmail: 'ananya@example.com',
    status: 'Confirmed',
    paymentMethod: 'COD',
    paymentStatus: 'Pending on Delivery',
    shippingAddress: {
      id: 'addr-ord-2',
      fullName: 'Ananya Sundaram',
      phone: '+91 99002 44556',
      street: '74 Temple View Lane, Anna Nagar',
      city: 'Madurai',
      state: 'Tamil Nadu',
      pincode: '625020',
    },
    items: [
      {
        key: 'banarasi-elegant',
        productId: 'banarasi-elegant',
        name: 'Elegant Banarasi Saree',
        price: 15999,
        image: PHOTOS.gold,
        quantity: 1,
        variantLabel: 'Colour: Mustard Gold',
      },
    ],
    subtotal: 15999,
    discount: 1600,
    shipping: 0,
    total: 14399,
    couponCode: 'SILK10',
  },
];

export const INITIAL_CONTACT_MESSAGES: ContactMessage[] = [
  {
    id: 'msg-1',
    name: 'Divya Natarajan',
    email: 'divya@example.com',
    phone: '+91 94440 11223',
    subject: 'Bridal Trousseau Bulk Order',
    message: 'Hi team, I would like to book a styling consultation for 6 bridal silk sarees for February.',
    createdAt: '2026-12-20',
    status: 'New',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
