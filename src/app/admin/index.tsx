import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import {
  AlertTriangleIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CollectionsLayersIcon,
  CrownIcon,
  DashboardIcon,
  EditIcon,
  EyeIcon,
  LogoutIcon,
  MailIcon,
  MandalaWatermark,
  MinusIcon,
  PackageIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  TrashIcon,
  TrendingUpIcon,
  UserIcon,
  UsersIcon,
} from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import { AdminCategory, AdminThemeId, CurrencyCode, useStore } from '@/context/store-context';
import {
  CategoryId,
  OrderItemRecord,
  OrderStatus,
  PHOTOS,
  ProductItem,
} from '@/data/home-data';

const CREAM = '#FFF9F2';
const CHARCOAL = '#211915';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'inventory'
  | 'users'
  | 'messages'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const DATE_RANGES = [
  'Dec 18, 2026 – Dec 24, 2026',
  'Last 30 Days',
  'This Month (Dec 2026)',
  'All Time',
];
const ADJUST_REASONS = ['New Stock Arrival', 'Damaged / Defective', 'Customer Return', 'Audit Correction'];

const THEME_PALETTES: Record<
  AdminThemeId,
  { name: string; primary: string; dark: string; pageBg: string; cardBg: string }
> = {
  maroon: { name: 'Royal Maroon', primary: '#6E0A21', dark: '#560718', pageBg: '#FFFDF9', cardBg: '#FFF9F2' },
  midnight: { name: 'Midnight Velvet', primary: '#1E293B', dark: '#0F172A', pageBg: '#F8FAFC', cardBg: '#F1F5F9' },
  ivory: { name: 'Ivory & Gold', primary: '#8A6320', dark: '#5E4212', pageBg: '#FFFDF7', cardBg: '#FAF3E3' },
  emerald: { name: 'Emerald Silk', primary: '#0F5E40', dark: '#083D29', pageBg: '#F7FBF9', cardBg: '#ECF7F2' },
};

const STATUS_META: Record<OrderStatus, { color: string; bg: string; text: string }> = {
  Pending: { color: '#E9C482', bg: '#FEF3C7', text: '#92400E' },
  Confirmed: { color: '#6E0A21', bg: '#FEF3C7', text: '#854D0E' },
  Shipped: { color: '#D99B1E', bg: '#FEF9C3', text: '#854D0E' },
  Delivered: { color: '#D17A7E', bg: '#E7F5E1', text: '#2F6F1A' },
  Cancelled: { color: '#9CA3AF', bg: '#F3F4F6', text: '#4B5563' },
};

function DonutChart({
  total,
  segments,
}: {
  total: number;
  segments: { status: OrderStatus; count: number; color: string }[];
}) {
  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const activeSegments = segments.filter((s) => s.count > 0);
  const sum = activeSegments.reduce((acc, s) => acc + s.count, 0) || 1;

  const arcs = activeSegments.reduce<
    { status: OrderStatus; color: string; dash: number; offset: number }[]
  >((acc, seg) => {
    const prevUsed = acc.reduce((s, item) => s + item.dash, 0);
    const dash = (seg.count / sum) * circumference;
    acc.push({ status: seg.status, color: seg.color, dash, offset: -prevUsed });
    return acc;
  }, []);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#F1E6DA" strokeWidth={strokeWidth} fill="none" />
        {arcs.map((arc) => (
          <Circle
            key={arc.status}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={arc.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arc.dash} ${circumference}`}
            strokeDashoffset={arc.offset}
            strokeLinecap="butt"
            fill="none"
            rotation={-90}
            origin={`${size / 2}, ${size / 2}`}
          />
        ))}
      </Svg>
      <View style={styles.donutCenter}>
        <ThemedText style={styles.donutCount}>{total}</ThemedText>
        <ThemedText style={styles.donutLabel}>Orders</ThemedText>
      </View>
    </View>
  );
}

function RevenueTrendChart({
  primaryColor,
  orders,
}: {
  primaryColor: string;
  orders: OrderItemRecord[];
}) {
  const values = [0, 0, 0, 0, 0, 0, 0];
  const end = new Date();
  end.setHours(12, 0, 0, 0);

  for (let i = 0; i < 7; i += 1) {
    const day = new Date(end);
    day.setDate(end.getDate() - (6 - i));
    const key = day.toISOString().slice(0, 10);
    values[i] = orders
      .filter((order) => order.status !== 'Cancelled')
      .filter((order) => String(order.createdAt).slice(0, 10) === key)
      .reduce((sum, order) => sum + order.total, 0);
  }

  const maxValue = Math.max(1, ...values);
  const xs = [12, 64, 118, 172, 226, 280, 334, 388];
  const points = values.map((value, index) => ({
    x: xs[index],
    y: value === 0 ? 112 : Math.max(16, 112 - (value / maxValue) * 96),
  }));
  const lineD =
    `M ${points[0].x} ${points[0].y} ` +
    points
      .slice(1)
      .map((p, idx) => {
        const prev = points[idx];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      })
      .join(' ');
  const areaD = `${lineD} L 388 128 L 12 128 Z`;

  return (
    <View style={{ width: '100%' }}>
      <Svg width="100%" height={140} viewBox="0 0 400 135">
        <Defs>
          <LinearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={primaryColor} stopOpacity="0.26" />
            <Stop offset="100%" stopColor={primaryColor} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>
        {[22, 48, 74, 100, 126].map((y) => (
          <Path key={y} d={`M 10 ${y} H 392`} stroke="#EFE4D7" strokeWidth={1} />
        ))}
        <Path d={areaD} fill="url(#revGrad)" />
        <Path d={lineD} stroke={primaryColor} strokeWidth={2.4} fill="none" />
        {points.map((p, idx) => (
          <Circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={idx === points.length - 1 ? 4.5 : 3.2}
            fill="#FFFFFF"
            stroke={primaryColor}
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View style={styles.chartXAxis}>
        {['Dec 18', 'Dec 19', 'Dec 20', 'Dec 21', 'Dec 22', 'Dec 23', 'Dec 24'].map((d) => (
          <ThemedText key={d} style={styles.chartAxisText}>{d}</ThemedText>
        ))}
      </View>
    </View>
  );
}

export default function AdminDashboardScreen() {
  const { width } = useWindowDimensions();
  const {
    isAdmin,
    token,
    apiConnected,
    products,
    categories,
    orders,
    users,
    contactMessages,
    stockLogs,
    currency,
    setCurrency,
    formatPrice,
    adminTheme,
    setAdminTheme,
    logout,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    markMessageReviewed,
    showToast,
  } = useStore();

  const palette = THEME_PALETTES[adminTheme];
  const isDesktop = Platform.OS === 'web' && width >= 960;
  const isMobile = Platform.OS !== 'web' || width < 680;

  const [tab, setTab] = useState<AdminTab>('overview');
  const [dateRange, setDateRange] = useState(DATE_RANGES[0]);
  const [dateMenuOpen, setDateMenuOpen] = useState(false);

  // Filters
  const [prodQuery, setProdQuery] = useState('');
  const [prodCat, setProdCat] = useState<string>('all');
  const [prodPage, setProdPage] = useState(1);
  const [orderQuery, setOrderQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [invQuery, setInvQuery] = useState('');
  const [invCat, setInvCat] = useState<string>('all');
  const [userQuery, setUserQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [msgQuery, setMsgQuery] = useState('');
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(contactMessages[0]?.id ?? null);
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [appearanceMode, setAppearanceMode] = useState<'light' | 'dark'>(
    adminTheme === 'midnight' ? 'dark' : 'light',
  );

  // Modals: Product Add/Edit, View, Delete
  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [viewProduct, setViewProduct] = useState<ProductItem | null>(null);
  const [deleteProdTarget, setDeleteProdTarget] = useState<ProductItem | null>(null);

  // Product Form fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [stock, setStock] = useState('10');
  const [category, setCategory] = useState<Exclude<CategoryId, 'all' | 'collections'>>('silk');
  const [collection, setCollection] = useState('Kanchipuram Silk');
  const [fabric, setFabric] = useState('Pure Silk');
  const [occasion, setOccasion] = useState('Wedding, Festive');
  const [weave, setWeave] = useState('Traditional Zari');
  const [badge, setBadge] = useState('NEW ARRIVAL');
  const [imageUrl, setImageUrl] = useState(PHOTOS.red);
  const [imageSizeLabel, setImageSizeLabel] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryInputUrl, setGalleryInputUrl] = useState('');
  const [colorOptionsText, setColorOptionsText] = useState('Royal Maroon, Antique Gold');
  const [offerText, setOfferText] = useState('');
  const [description, setDescription] = useState('');
  const [activeMetaField, setActiveMetaField] = useState<'collection' | 'fabric' | 'occasion' | 'weave' | null>(null);

  // Modals: Category Add/Edit, Delete
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catImage, setCatImage] = useState(PHOTOS.red);
  const [catImageSizeLabel, setCatImageSizeLabel] = useState<string | null>(null);
  const [catPrice, setCatPrice] = useState('5499');

  const pickLocalImage = (onPicked: (dataUrl: string, sizeLabel: string) => void) => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      showToast('Paste an image URL on mobile, or upload from Web Admin');
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const maxBytes = 5 * 1024 * 1024;
      if (file.size > maxBytes) {
        showToast('Image exceeds 5MB limit. Choose a smaller file.');
        return;
      }
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      const formData = new FormData();
      formData.append('image', file);

      fetch('http://localhost:5000/api/upload/product-image', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      })
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || 'Image upload failed');
          if (!data.url) throw new Error('Upload did not return an image URL');
          onPicked(data.url, `${file.name} (${mb} MB)`);
          showToast(`Image uploaded (${mb} MB)`);
        })
        .catch((error: Error) => {
          showToast(error.message || 'Image upload failed');
        });
    };
    input.click();
  };
  const [deleteCatTarget, setDeleteCatTarget] = useState<AdminCategory | null>(null);

  // Modals: Inventory Reason
  const [invModal, setInvModal] = useState<{ product: ProductItem; delta: number } | null>(null);
  const [invReason, setInvReason] = useState(ADJUST_REASONS[0]);

  // Modals: Order View
  const [viewOrder, setViewOrder] = useState<OrderItemRecord | null>(null);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = prodCat === 'all' || p.category === prodCat;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [prodCat, prodQuery, products]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const stOk = orderFilter === 'all' || o.status === orderFilter;
      const qOk =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [orderFilter, orderQuery, orders]);

  const filteredInventory = useMemo(() => {
    const q = invQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = invCat === 'all' || p.category === invCat;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [invCat, invQuery, products]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk = userRoleFilter === 'all' || u.role === userRoleFilter;
      const qOk =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q);
      return roleOk && qOk;
    });
  }, [userQuery, userRoleFilter, users]);

  const filteredMessages = useMemo(() => {
    const q = msgQuery.trim().toLowerCase();
    return contactMessages.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q),
    );
  }, [contactMessages, msgQuery]);

  if (!isAdmin) {
    return <Redirect href={'/admin/login' as never} />;
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalProductValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const inStockCount = products.filter((p) => p.stock > 0).length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const confirmedOrders = orders.filter((o) => o.status === 'Confirmed').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
  const unreadMessages = contactMessages.filter((m) => m.status === 'New').length;
  const adminUsersCount = users.filter((u) => u.role === 'admin').length;
  const customerUsersCount = users.filter((u) => u.role === 'customer').length;
  const activeMessage =
    filteredMessages.find((m) => m.id === selectedMsgId) ?? filteredMessages[0] ?? null;

  const generateNextSku = () => {
    const nums = products
      .map((p) => {
        const m = /^FH-(\d+)$/i.exec(p.sku.trim());
        return m ? parseInt(m[1], 10) : 0;
      })
      .filter((n) => n > 0);
    const nextNum = (nums.length > 0 ? Math.max(...nums) : products.length) + 1;
    return `FH-${String(nextNum).padStart(3, '0')}`;
  };

  const openAddProduct = () => {
    setEditingProdId(null);
    setName('');
    setSku(generateNextSku());
    setPrice('');
    setMrp('');
    setStock('10');
    {
      const firstCategory = categories
        .map((cat) => cat.name.toLowerCase())
        .find((cat) => !['all', 'collections'].includes(cat));
      setCategory((firstCategory as Exclude<CategoryId, 'all' | 'collections'> | undefined) ?? 'silk');
    }
    setCollection('Kanchipuram Silk');
    setFabric('Pure Silk');
    setOccasion('Wedding, Festive');
    setWeave('Traditional Zari');
    setBadge('NEW ARRIVAL');
    setImageUrl('');
    setImageSizeLabel(null);
    setGalleryImages([]);
    setGalleryInputUrl('');
    setColorOptionsText('Royal Maroon, Antique Gold');
    setOfferText('');
    setDescription('');
    setProdFormOpen(true);
  };

  const openEditProduct = (p: ProductItem) => {
    setEditingProdId(p.id);
    setName(p.name);
    setSku(p.sku);
    setPrice(String(p.price));
    setMrp(String(p.mrp));
    setStock(String(p.stock));
    setCategory(p.category);
    setCollection(p.collection);
    setFabric(p.fabric);
    setOccasion(p.occasion);
    setWeave(p.weave);
    setBadge(p.badge ?? '');
    setImageUrl(p.image);
    setImageSizeLabel(null);
    setGalleryImages((p.gallery ?? []).filter((g) => g && g !== p.image).slice(0, 5));
    setGalleryInputUrl('');
    setColorOptionsText((p.colorOptions ?? ['Royal Maroon']).join(', '));
    setOfferText(p.discountLabel ?? '');
    setDescription(p.description);
    setProdFormOpen(true);
  };

  const handleSaveProduct = async () => {
    const numPrice = Math.max(0, Number(price) || 0);
    const numMrp = Math.max(numPrice, Number(mrp) || numPrice);
    const numStock = Math.max(0, Number(stock) || 0);
    if (!name.trim() || numPrice <= 0) {
      showToast('Enter product name and valid price');
      return;
    }
    if (!imageUrl.trim()) {
      showToast('Main product image is required');
      return;
    }
    const pct = numMrp > numPrice ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0;
    const finalOffer = offerText.trim() || (pct > 0 ? `${pct}% OFF` : 'NEW');
    const parsedColors = colorOptionsText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const finalColors = parsedColors.length > 0 ? parsedColors : ['Royal Maroon'];
    const finalGallery = [imageUrl.trim(), ...galleryImages.filter((g) => g !== imageUrl.trim())].slice(0, 6);

    if (editingProdId) {
      await updateProduct(editingProdId, {
        name: name.trim(),
        sku: sku.trim() || generateNextSku(),
        price: numPrice,
        mrp: numMrp,
        discountLabel: finalOffer,
        stock: numStock,
        category,
        collection: collection.trim() || 'Signature Silk',
        badge: badge.trim() || undefined,
        image: imageUrl.trim(),
        gallery: finalGallery,
        colorOptions: finalColors,
        fabric: fabric.trim() || 'Pure Silk',
        weave: weave.trim() || 'Traditional Zari',
        occasion: occasion.trim() || 'Wedding, Festive',
        description: description.trim() || 'Curated FashionHub heritage saree.',
      });
    } else {
      await addProduct({
        name: name.trim(),
        sku: sku.trim() || generateNextSku(),
        price: numPrice,
        mrp: numMrp,
        discountLabel: finalOffer,
        badge: badge.trim() || undefined,
        badgeColor: palette.primary,
        badgeTextColor: '#FFFFFF',
        image: imageUrl.trim(),
        gallery: finalGallery,
        category,
        collection: collection.trim() || 'Signature Silk',
        fabric: fabric.trim() || 'Pure Silk',
        weave: weave.trim() || 'Traditional Zari',
        occasion: occasion.trim() || 'Wedding, Festive',
        texture: 'Rich & Lustrous',
        colorOptions: finalColors,
        care: 'Dry clean only. Store in breathable muslin.',
        description: description.trim() || 'Curated FashionHub heritage saree.',
        stock: numStock,
        rating: 4.8,
        reviewCount: 0,
      });
    }
    setProdFormOpen(false);
  };

  const openAddCategory = () => {
    setEditingCatId(null);
    setCatName('');
    setCatImage(PHOTOS.red);
    setCatPrice('5499');
    setCatFormOpen(true);
  };

  const openEditCategory = (cat: AdminCategory) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatImage(cat.image);
    setCatPrice(String(cat.price));
    setCatFormOpen(true);
  };

  const handleSaveCategory = () => {
    const numPrice = Math.max(0, Number(catPrice) || 0);
    if (!catName.trim() || numPrice <= 0) {
      showToast('Enter category name and starting price');
      return;
    }
    if (!catImage.trim()) {
      showToast('Upload a category image');
      return;
    }
    if (editingCatId) {
      updateCategory(editingCatId, {
        name: catName.trim(),
        image: catImage.trim() || PHOTOS.red,
        price: numPrice,
      });
    } else {
      addCategory({
        name: catName.trim(),
        image: catImage.trim() || PHOTOS.red,
        price: numPrice,
      });
    }
    setCatFormOpen(false);
  };

  const navItems: { id: AdminTab; label: string; badge?: number; Icon: typeof DashboardIcon }[] = [
    { id: 'overview', label: 'Overview', Icon: DashboardIcon },
    { id: 'products', label: 'Products', badge: products.length, Icon: PackageIcon },
    { id: 'categories', label: 'Categories', badge: categories.length, Icon: CollectionsLayersIcon },
    { id: 'orders', label: 'Orders', badge: pendingOrders || undefined, Icon: ShoppingCartIcon },
    { id: 'inventory', label: 'Inventory', badge: lowStockCount || undefined, Icon: AlertTriangleIcon },
    { id: 'users', label: 'Users', badge: users.length, Icon: UsersIcon },
    { id: 'messages', label: 'Messages', badge: unreadMessages || undefined, Icon: MailIcon },
    { id: 'settings', label: 'Settings', Icon: ShieldCheckIcon },
  ];

  const statusBreakdown = ORDER_STATUSES.map((st) => ({
    status: st,
    count: orders.filter((o) => o.status === st).length,
    color: STATUS_META[st].color,
  }));

  const prodTotalPages = Math.max(1, Math.ceil(filteredProducts.length / 6));
  const pagedProducts = filteredProducts.slice((prodPage - 1) * 6, prodPage * 6);

  return (
    <View style={[styles.root, { backgroundColor: palette.pageBg }]}>
      {/* Fixed Full-Left Sidebar (Desktop) */}
      {isDesktop && (
        <View style={[styles.fixedSidebar, { backgroundColor: palette.dark }]}>
          <View pointerEvents="none" style={styles.sidebarMandala}>
            <MandalaWatermark size={160} color="#D89A56" opacity={0.25} />
          </View>

          <View style={styles.sideBrandBox}>
            <View style={styles.sideLogoPlate}>
              <Image
                source={require('@/assets/images/fashionhub-logo.png')}
                contentFit="contain"
                style={styles.sideLogo}
              />
            </View>
            <ThemedText style={styles.sideSubtitle}>CONTROL CENTER</ThemedText>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sideNavList}>
            {navItems.map(({ id, label, badge: count, Icon }) => {
              const active = tab === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setTab(id)}
                  style={[styles.sideBtn, active && styles.sideBtnActive]}>
                  <Icon size={18} color={active ? palette.dark : '#F9EDE2'} />
                  <ThemedText style={[styles.sideText, active && { color: palette.dark }]}>
                    {label}
                  </ThemedText>
                  {count !== undefined && (
                    <View style={[styles.sideBadge, active && { backgroundColor: palette.dark }]}>
                      <ThemedText style={[styles.sideBadgeText, active && { color: '#FFFFFF' }]}>
                        {count}
                      </ThemedText>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.sideBottom}>
            <Pressable
              onPress={() => {
                logout();
                router.replace('/admin/login' as never);
              }}
              style={styles.sideLogoutBtn}>
              <LogoutIcon size={16} color="#F2CA85" />
              <ThemedText style={styles.sideLogoutText}>Sign Out</ThemedText>
            </Pressable>
          </View>
        </View>
      )}

      {/* Right Main Area (No Footer) */}
      <View style={styles.mainArea}>
        {/* Top Bar */}
        <View style={[styles.topBar, { backgroundColor: palette.dark }, isMobile && styles.topBarMobile]}>
          <View style={styles.topBarLeft}>
            {isMobile && (
              <View style={styles.sideLogoPlate}>
                <Image
                  source={require('@/assets/images/fashionhub-logo.png')}
                  contentFit="contain"
                  style={{ width: 88, height: 28 }}
                />
              </View>
            )}
            <View>
              <ThemedText style={styles.kicker}>ADMIN DASHBOARD</ThemedText>
              <ThemedText style={[styles.title, isMobile && { fontSize: 17 }]}>
                {navItems.find((n) => n.id === tab)?.label ?? 'Overview'}
              </ThemedText>
            </View>
          </View>

          <View style={styles.topBarRight}>
            <View style={[styles.statusChip, isMobile && { paddingHorizontal: 9, paddingVertical: 5 }]}>
              <View style={[styles.statusDot, { backgroundColor: apiConnected ? '#4ADE80' : '#F2CA85' }]} />
              <ThemedText style={[styles.statusChipText, isMobile && { fontSize: 10.5 }]}>
                {isMobile ? (apiConnected ? 'Live' : 'Local') : apiConnected ? 'MongoDB API Live' : 'Local Store'}
              </ThemedText>
            </View>
            {!isDesktop && (
              <Pressable
                onPress={() => {
                  logout();
                  router.replace('/admin/login' as never);
                }}
                style={styles.logoutChip}>
                <LogoutIcon size={14} color="#F2CA85" />
              </Pressable>
            )}
          </View>
        </View>

        {/* Mobile Horizontal Tabs */}
        {!isDesktop && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.mobileTabsScroll}
            contentContainerStyle={styles.mobileTabs}>
            {navItems.map(({ id, label, badge: count }) => {
              const active = tab === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setTab(id)}
                  style={[styles.mTab, active && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                  <ThemedText style={[styles.mTabText, active && { color: '#FFFFFF' }]}>
                    {label}
                    {count !== undefined ? ` (${count})` : ''}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Scrollable Workspace */}
        <ScrollView
          style={styles.workspaceScroll}
          contentContainerStyle={[styles.workspace, isMobile && styles.workspaceMobile]}>
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <View style={styles.sectionGap}>
              <View style={styles.greetingRow}>
                <View>
                  <ThemedText style={[styles.greetingTitle, { color: palette.primary }]}>
                    Welcome Back, Admin! 👋
                  </ThemedText>
                  <ThemedText style={styles.greetingSub}>
                    Here&apos;s what&apos;s happening with your store today.
                  </ThemedText>
                </View>

                <View style={{ position: 'relative', zIndex: 30 }}>
                  <Pressable onPress={() => setDateMenuOpen((o) => !o)} style={styles.datePill}>
                    <CalendarIcon size={15} color={palette.primary} />
                    <ThemedText style={styles.dateText}>{dateRange}</ThemedText>
                    <ChevronDownIcon size={12} color="#5A4F48" />
                  </Pressable>
                  {dateMenuOpen && (
                    <View style={styles.dateDropdown}>
                      {DATE_RANGES.map((dr) => (
                        <Pressable
                          key={dr}
                          onPress={() => {
                            setDateRange(dr);
                            setDateMenuOpen(false);
                            showToast(`Date range: ${dr}`);
                          }}
                          style={[styles.dateOption, dr === dateRange && { backgroundColor: '#F8E8E5' }]}>
                          <ThemedText style={styles.dateOptionText}>{dr}</ThemedText>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.kpiGrid}>
                {[
                  { label: 'Total Revenue', val: formatPrice(totalRevenue), trend: '+18.4%', Icon: ShoppingBagIcon, good: true },
                  { label: 'Total Orders', val: String(orders.length), trend: '+100%', Icon: ShoppingCartIcon, good: true },
                  { label: 'Active Products', val: String(products.length), trend: '+0%', Icon: CollectionsLayersIcon, good: true },
                  { label: 'Low Stock (≤5)', val: String(lowStockCount), trend: lowStockCount === 0 ? 'All Good' : `${lowStockCount} Alert`, Icon: AlertTriangleIcon, good: lowStockCount === 0 },
                ].map(({ label, val, trend, Icon, good }) => (
                  <View key={label} style={[styles.kpiCard, { backgroundColor: palette.cardBg }, isMobile && { minWidth: '46%' }]}>
                    <View style={styles.kpiTop}>
                      <View style={styles.kpiIconCircle}><Icon size={18} color={palette.primary} /></View>
                      <ThemedText style={styles.kpiLabel}>{label}</ThemedText>
                    </View>
                    <ThemedText style={[styles.kpiVal, { color: palette.primary }]}>{val}</ThemedText>
                    <View style={[styles.trendPill, { backgroundColor: good ? '#E7F5E1' : '#FEF3C7' }]}>
                      <ThemedText style={[styles.trendText, { color: good ? '#2F6F1A' : '#92400E' }]}>{trend}</ThemedText>
                    </View>
                  </View>
                ))}
              </View>

              <View style={[styles.chartsRow, isDesktop && styles.chartsRowDesktop]}>
                <View style={[styles.panelCard, isDesktop && { flex: 1 }]}>
                  <View style={styles.cardHeaderRow}>
                    <TrendingUpIcon size={18} color={palette.primary} />
                    <ThemedText style={styles.panelTitle}>Order Status Breakdown</ThemedText>
                  </View>
                  <View style={[styles.donutWrap, isMobile && { flexDirection: 'column' }]}>
                    <DonutChart total={orders.length} segments={statusBreakdown} />
                    <View style={styles.legendCol}>
                      {statusBreakdown.map((item) => {
                        const pct = orders.length ? Math.round((item.count / orders.length) * 100) : 0;
                        return (
                          <View key={item.status} style={styles.legendRow}>
                            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                            <ThemedText style={styles.legendLabel}>{item.status}</ThemedText>
                            <ThemedText style={styles.legendVal}>{item.count} ({pct}%)</ThemedText>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                </View>

                <View style={[styles.panelCard, isDesktop && { flex: 1.08 }]}>
                  <View style={styles.between}>
                    <View style={styles.cardHeaderRow}>
                      <TrendingUpIcon size={18} color={palette.primary} />
                      <ThemedText style={styles.panelTitle}>Revenue Trend</ThemedText>
                    </View>
                    <View style={styles.totalPill}>
                      <ThemedText style={[styles.totalPillText, { color: palette.primary }]}>
                        Total: {formatPrice(totalRevenue)}
                      </ThemedText>
                    </View>
                  </View>
                  <RevenueTrendChart primaryColor={palette.primary} orders={orders} />
                </View>
              </View>

              <View style={styles.panelCard}>
                <View style={styles.between}>
                  <View style={styles.cardHeaderRow}>
                    <PackageIcon size={18} color={palette.primary} />
                    <ThemedText style={styles.panelTitle}>Recent Orders</ThemedText>
                  </View>
                  <Pressable onPress={() => setTab('orders')}>
                    <ThemedText style={[styles.linkText, { color: palette.primary }]}>Manage All Orders →</ThemedText>
                  </Pressable>
                </View>

                {orders.slice(0, 4).map((o) => {
                  const firstImg = o.items[0]?.image ?? PHOTOS.red;
                  const meta = STATUS_META[o.status];
                  return (
                    <View key={o.id} style={styles.recentOrderRow}>
                      <Image source={{ uri: firstImg }} contentFit="cover" style={styles.orderThumb} />
                      <View style={{ flex: 1 }}>
                        <ThemedText style={styles.rowPrimary}>{o.orderNumber} · {o.customerName}</ThemedText>
                        <ThemedText style={styles.rowSecondary}>{o.createdAt} · {o.paymentMethod}</ThemedText>
                      </View>
                      <ThemedText style={[styles.rowPrice, { color: palette.primary }]}>{formatPrice(o.total)}</ThemedText>
                      <View style={[styles.pill, { backgroundColor: meta.bg }]}>
                        <ThemedText style={[styles.pillText, { color: meta.text }]}>{o.status}</ThemedText>
                      </View>
                      <Pressable onPress={() => setViewOrder(o)} style={styles.eyeCircle}>
                        <EyeIcon size={15} color={palette.primary} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <View style={styles.sectionGap}>
              <View style={styles.between}>
                <View>
                  <ThemedText style={[styles.greetingTitle, { color: palette.primary }]}>Products ({products.length})</ThemedText>
                  <ThemedText style={styles.greetingSub}>Manage your saree collection, pricing and inventory.</ThemedText>
                </View>
                <Pressable onPress={openAddProduct} style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary }]}>
                  <PlusIcon size={14} color="#FFFFFF" />
                  <ThemedText style={styles.smallPrimaryText}>Add Saree</ThemedText>
                </Pressable>
              </View>

              <View style={styles.kpiGrid}>
                {[
                  { label: 'Total Products', val: String(products.length), Icon: PackageIcon },
                  { label: 'Total Stock', val: String(totalStock), Icon: CollectionsLayersIcon },
                  { label: 'Total Product Value', val: formatPrice(totalProductValue), Icon: ShoppingBagIcon },
                  { label: 'Low Stock (≤5)', val: String(lowStockCount), Icon: AlertTriangleIcon },
                ].map(({ label, val, Icon }) => (
                  <View key={label} style={[styles.kpiCard, { backgroundColor: palette.cardBg }, isMobile && { minWidth: '46%' }]}>
                    <View style={styles.kpiTop}>
                      <View style={styles.kpiIconCircle}><Icon size={18} color={palette.primary} /></View>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={[styles.kpiValSm, { color: palette.primary }]}>{val}</ThemedText>
                        <ThemedText style={styles.kpiLabel}>{label}</ThemedText>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.filterToolbar}>
                <View style={[styles.searchPill, { minHeight: 52 }]}>
                  <SearchIcon size={16} color="#6E625B" />
                  <TextInput
                    value={prodQuery}
                    onChangeText={(t) => { setProdQuery(t); setProdPage(1); }}
                    placeholder="Search products by name, SKU or category..."
                    placeholderTextColor="#8B7E74"
                    style={styles.searchInput}
                  />
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {(['all', ...categories
                    .map((cat) => cat.name.toLowerCase())
                    .filter((cat, index, list) => !['all', 'collections'].includes(cat) && list.indexOf(cat) === index)] as const).map((cat) => (
                    <Pressable
                      key={cat}
                      onPress={() => { setProdCat(cat); setProdPage(1); }}
                      style={[styles.miniChip, prodCat === cat && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                      <ThemedText style={[styles.miniChipText, prodCat === cat && { color: '#FFFFFF', fontWeight: '700' }]}>
                        {cat === 'all' ? 'All Categories' : cat.toUpperCase()}
                      </ThemedText>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.tableCard}>
                {!isMobile && (
                  <View style={styles.tableHead}>
                    <ThemedText style={[styles.th, { flex: 2.2, color: palette.primary }]}>PRODUCT</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, color: palette.primary }]}>CATEGORY</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, color: palette.primary }]}>STOCK</ThemedText>
                    <ThemedText style={[styles.th, { flex: 0.9, color: palette.primary }]}>PRICE</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, textAlign: 'right', color: palette.primary }]}>ACTIONS</ThemedText>
                  </View>
                )}

                {pagedProducts.map((p) => {
                  const low = p.stock <= 5;
                  return (
                    <View key={p.id} style={[styles.tableRow, isMobile && styles.tableRowMobile]}>
                      <View style={{ flex: 2.2, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <Image source={{ uri: p.image }} contentFit="cover" style={styles.thumb} />
                        <View style={{ flex: 1 }}>
                          <ThemedText numberOfLines={1} style={styles.rowPrimary}>{p.name}</ThemedText>
                          <ThemedText style={styles.rowSecondary}>{p.sku}</ThemedText>
                        </View>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.catBadge}><ThemedText style={[styles.catBadgeText, { color: palette.primary }]}>{p.category}</ThemedText></View>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={[styles.stockPill, { backgroundColor: low ? '#FEF3C7' : '#E7F5E1' }]}>
                          <View style={[styles.stockDot, { backgroundColor: low ? '#D97706' : '#2F6F1A' }]} />
                          <ThemedText style={[styles.stockPillText, { color: low ? '#92400E' : '#2F6F1A' }]}>{p.stock} In Stock</ThemedText>
                        </View>
                      </View>
                      <ThemedText style={[styles.rowPrice, { flex: 0.9, color: palette.primary }]}>{formatPrice(p.price)}</ThemedText>
                      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
                        <Pressable onPress={() => openEditProduct(p)} style={styles.iconAction}><EditIcon size={15} color={palette.primary} /></Pressable>
                        <Pressable onPress={() => setDeleteProdTarget(p)} style={styles.iconAction}><TrashIcon size={15} color="#9E2A35" /></Pressable>
                        <Pressable onPress={() => setViewProduct(p)} style={styles.iconAction}><EyeIcon size={15} color={palette.primary} /></Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>

              {prodTotalPages > 1 && (
                <View style={styles.paginationRow}>
                  <Pressable disabled={prodPage <= 1} onPress={() => setProdPage((p) => Math.max(1, p - 1))} style={styles.pageArrow}><ChevronLeftIcon size={14} color={CHARCOAL} /></Pressable>
                  {Array.from({ length: prodTotalPages }, (_, i) => i + 1).map((pg) => (
                    <Pressable key={pg} onPress={() => setProdPage(pg)} style={[styles.pageBtn, pg === prodPage && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                      <ThemedText style={[styles.pageText, pg === prodPage && { color: '#FFFFFF' }]}>{pg}</ThemedText>
                    </Pressable>
                  ))}
                  <Pressable disabled={prodPage >= prodTotalPages} onPress={() => setProdPage((p) => Math.min(prodTotalPages, p + 1))} style={styles.pageArrow}><ChevronRightIcon size={14} color={CHARCOAL} /></Pressable>
                </View>
              )}
            </View>
          )}

          {/* CATEGORIES (Name, Image, Price) */}
          {tab === 'categories' && (
            <View style={styles.sectionGap}>
              <View style={styles.between}>
                <View>
                  <ThemedText style={[styles.greetingTitle, { color: palette.primary }]}>Categories ({categories.length})</ThemedText>
                  <ThemedText style={styles.greetingSub}>Add and manage saree categories with name, image and starting price.</ThemedText>
                </View>
                <Pressable onPress={openAddCategory} style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary }]}>
                  <PlusIcon size={14} color="#FFFFFF" />
                  <ThemedText style={styles.smallPrimaryText}>Add Category</ThemedText>
                </Pressable>
              </View>

              <View style={styles.catGrid}>
                {categories.map((cat) => (
                  <View key={cat.id} style={[styles.catCard, isMobile && { width: '100%' }]}>
                    <Image source={{ uri: cat.image }} contentFit="cover" style={styles.catImg} />
                    <View style={styles.catBody}>
                      <ThemedText style={styles.rowPrimary}>{cat.name}</ThemedText>
                      <ThemedText style={[styles.rowPrice, { color: palette.primary }]}>
                        From {formatPrice(cat.price)}
                      </ThemedText>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                        <Pressable onPress={() => openEditCategory(cat)} style={styles.iconAction}>
                          <EditIcon size={15} color={palette.primary} />
                        </Pressable>
                        <Pressable onPress={() => setDeleteCatTarget(cat)} style={styles.iconAction}>
                          <TrashIcon size={15} color="#9E2A35" />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <View style={styles.sectionGap}>
              <View style={styles.kpiGrid}>
                {[
                  { label: 'Total Orders', val: String(orders.length), Icon: ShoppingCartIcon },
                  { label: 'Confirmed Orders', val: String(confirmedOrders), Icon: ShieldCheckIcon },
                  { label: 'Delivered Orders', val: String(deliveredOrders), Icon: PackageIcon },
                  { label: 'Total Order Value', val: formatPrice(totalRevenue), Icon: ShoppingBagIcon },
                ].map(({ label, val, Icon }) => (
                  <View key={label} style={[styles.kpiCard, { backgroundColor: palette.cardBg }, isMobile && { minWidth: '46%' }]}>
                    <View style={styles.kpiTop}>
                      <View style={styles.kpiIconCircle}><Icon size={18} color={palette.primary} /></View>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={[styles.kpiValSm, { color: palette.primary }]}>{val}</ThemedText>
                        <ThemedText style={styles.kpiLabel}>{label}</ThemedText>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.filterToolbar}>
                <View style={[styles.searchPill, { minHeight: 52 }]}>
                  <SearchIcon size={16} color="#6E625B" />
                  <TextInput value={orderQuery} onChangeText={setOrderQuery} placeholder="Search by Order ID, customer or email..." placeholderTextColor="#8B7E74" style={styles.searchInput} />
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {(['all', ...ORDER_STATUSES] as const).map((st) => (
                    <Pressable key={st} onPress={() => setOrderFilter(st)} style={[styles.miniChip, orderFilter === st && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                      <ThemedText style={[styles.miniChipText, orderFilter === st && { color: '#FFFFFF', fontWeight: '700' }]}>
                        {st === 'all' ? 'All Status' : st}
                      </ThemedText>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={{ gap: 14 }}>
                {filteredOrders.map((order) => {
                  const meta = STATUS_META[order.status];
                  const firstImg = order.items[0]?.image ?? PHOTOS.red;
                  return (
                    <View key={order.id} style={styles.orderCard}>
                      <View style={[styles.orderMainRow, isMobile && { flexDirection: 'column', alignItems: 'flex-start' }]}>
                        <Image source={{ uri: firstImg }} contentFit="cover" style={styles.orderCardImg} />
                        <View style={{ flex: 1, gap: 4 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <ThemedText style={styles.orderNum}>{order.orderNumber}</ThemedText>
                            <View style={[styles.pill, { backgroundColor: meta.bg }]}>
                              <ThemedText style={[styles.pillText, { color: meta.text }]}>{order.status}</ThemedText>
                            </View>
                          </View>
                          <ThemedText style={styles.rowSecondary}>{order.customerName} · {order.customerEmail} · {order.createdAt} · {order.paymentMethod} ({order.paymentStatus})</ThemedText>
                          <ThemedText style={styles.rowSecondary}>Ship to: {order.shippingAddress.street}, {order.shippingAddress.city} - {order.shippingAddress.pincode}</ThemedText>
                        </View>
                        <View style={{ alignItems: isMobile ? 'flex-start' : 'flex-end', gap: 8 }}>
                          <ThemedText style={[styles.orderTotal, { color: palette.primary }]}>{formatPrice(order.total)}</ThemedText>
                          <Pressable onPress={() => setViewOrder(order)} style={styles.viewDetailsBtn}>
                            <EyeIcon size={14} color={palette.primary} />
                            <ThemedText style={[styles.viewDetailsText, { color: palette.primary }]}>View Details →</ThemedText>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* INVENTORY (With Reason Modal) */}
          {tab === 'inventory' && (
            <View style={styles.sectionGap}>
              <View style={styles.between}>
                <View>
                  <ThemedText style={[styles.greetingTitle, { color: palette.primary }]}>Inventory Management</ThemedText>
                  <ThemedText style={styles.greetingSub}>Adjustments require a reason and are logged below.</ThemedText>
                </View>
              </View>

              <View style={styles.kpiGrid}>
                {[
                  { label: 'Total Products', val: String(products.length), Icon: PackageIcon },
                  { label: 'Total Stock', val: String(totalStock), Icon: CollectionsLayersIcon },
                  { label: 'In Stock', val: String(inStockCount), Icon: TrendingUpIcon },
                  { label: 'Low Stock (≤5)', val: String(lowStockCount), Icon: AlertTriangleIcon },
                ].map(({ label, val, Icon }) => (
                  <View key={label} style={[styles.kpiCard, { backgroundColor: palette.cardBg }, isMobile && { minWidth: '46%' }]}>
                    <View style={styles.kpiTop}>
                      <View style={styles.kpiIconCircle}><Icon size={18} color={palette.primary} /></View>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={[styles.kpiValSm, { color: palette.primary }]}>{val}</ThemedText>
                        <ThemedText style={styles.kpiLabel}>{label}</ThemedText>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.filterToolbar}>
                <View style={[styles.searchPill, { height: 56, borderRadius: 28, minHeight: 56 }]}>
                  <SearchIcon size={16} color="#6E625B" />
                  <TextInput value={invQuery} onChangeText={setInvQuery} placeholder="Search products by name or SKU..." placeholderTextColor="#8B7E74" style={styles.searchInput} />
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {(['all', ...categories
                    .map((cat) => cat.name.toLowerCase())
                    .filter((cat, index, list) => !['all', 'collections'].includes(cat) && list.indexOf(cat) === index)] as const).map((cat) => (
                    <Pressable key={cat} onPress={() => setInvCat(cat)} style={[styles.miniChip, invCat === cat && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                      <ThemedText style={[styles.miniChipText, invCat === cat && { color: '#FFFFFF', fontWeight: '700' }]}>
                        {cat === 'all' ? 'All Categories' : cat.toUpperCase()}
                      </ThemedText>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.tableCard}>
                {!isMobile && (
                  <View style={styles.tableHead}>
                    <ThemedText style={[styles.th, { flex: 2.2, color: palette.primary }]}>PRODUCT</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, color: palette.primary }]}>SKU</ThemedText>
                    <ThemedText style={[styles.th, { flex: 0.7, color: palette.primary }]}>STOCK</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, color: palette.primary }]}>STATUS</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1.1, color: palette.primary }]}>ADJUST</ThemedText>
                  </View>
                )}

                {filteredInventory.map((p) => {
                  const low = p.stock <= 5;
                  return (
                    <View key={p.id} style={[styles.tableRow, isMobile && styles.tableRowMobile]}>
                      <View style={{ flex: 2.2, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <Image source={{ uri: p.image }} contentFit="cover" style={styles.thumb} />
                        <View style={{ flex: 1 }}>
                          <ThemedText numberOfLines={1} style={styles.rowPrimary}>{p.name}</ThemedText>
                          <ThemedText style={styles.rowSecondary}>{p.category}</ThemedText>
                        </View>
                      </View>
                      <ThemedText style={[styles.rowSecondary, { flex: 1 }]}>{p.sku}</ThemedText>
                      <ThemedText style={[styles.rowPrimary, { flex: 0.7 }]}>{p.stock}</ThemedText>
                      <View style={{ flex: 1 }}>
                        <View style={[styles.stockPill, { backgroundColor: low ? '#FEF3C7' : '#E7F5E1' }]}>
                          <View style={[styles.stockDot, { backgroundColor: low ? '#D97706' : '#2F6F1A' }]} />
                          <ThemedText style={[styles.stockPillText, { color: low ? '#92400E' : '#2F6F1A' }]}>{low ? 'Low Stock' : 'In Stock'}</ThemedText>
                        </View>
                      </View>
                      <View style={{ flex: 1.1 }}>
                        <View style={styles.stockStepper}>
                          <Pressable onPress={() => { setInvReason(ADJUST_REASONS[0]); setInvModal({ product: p, delta: -1 }); }} style={styles.stepBtn}><MinusIcon size={13} color={CHARCOAL} /></Pressable>
                          <ThemedText style={[styles.stepVal, low && { color: '#B45309' }]}>{p.stock}</ThemedText>
                          <Pressable onPress={() => { setInvReason(ADJUST_REASONS[0]); setInvModal({ product: p, delta: 1 }); }} style={styles.stepBtn}><PlusIcon size={13} color={CHARCOAL} /></Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>

              {stockLogs.length > 0 && (
                <View style={styles.panelCard}>
                  <ThemedText style={styles.panelTitle}>Recent Stock Adjustment Logs</ThemedText>
                  {stockLogs.slice(0, 6).map((log) => (
                    <View key={log.id} style={styles.recentOrderRow}>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={styles.rowPrimary}>{log.productName}</ThemedText>
                        <ThemedText style={styles.rowSecondary}>Reason: {log.reason} · {log.createdAt}</ThemedText>
                      </View>
                      <ThemedText style={[styles.rowPrice, { color: log.delta >= 0 ? '#2F6F1A' : '#9E2A35' }]}>
                        {log.delta >= 0 ? `+${log.delta}` : log.delta}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* USERS */}
          {tab === 'users' && (
            <View style={styles.sectionGap}>
              <View style={styles.kpiGrid}>
                {[
                  { label: 'Total Users', val: String(users.length), Icon: UsersIcon },
                  { label: 'Admin', val: String(adminUsersCount), Icon: CrownIcon },
                  { label: 'Customer', val: String(customerUsersCount), Icon: UserIcon },
                  { label: 'Active Accounts', val: '100%', Icon: ShieldCheckIcon },
                ].map(({ label, val, Icon }) => (
                  <View key={label} style={[styles.kpiCard, { backgroundColor: palette.cardBg }, isMobile && { minWidth: '46%' }]}>
                    <View style={styles.kpiTop}>
                      <View style={styles.kpiIconCircle}><Icon size={18} color={palette.primary} /></View>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={[styles.kpiValSm, { color: palette.primary }]}>{val}</ThemedText>
                        <ThemedText style={styles.kpiLabel}>{label}</ThemedText>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.filterToolbar}>
                <View style={styles.searchPill}>
                  <SearchIcon size={16} color="#6E625B" />
                  <TextInput value={userQuery} onChangeText={setUserQuery} placeholder="Search users by name, email or phone..." placeholderTextColor="#8B7E74" style={styles.searchInput} />
                </View>
                <View style={styles.chipRow}>
                  {(['all', 'admin', 'customer'] as const).map((r) => (
                    <Pressable key={r} onPress={() => setUserRoleFilter(r)} style={[styles.miniChip, userRoleFilter === r && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                      <ThemedText style={[styles.miniChipText, userRoleFilter === r && { color: '#FFFFFF', fontWeight: '700' }]}>
                        {r === 'all' ? 'All Roles' : r.toUpperCase()}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.tableCard}>
                {!isMobile && (
                  <View style={styles.tableHead}>
                    <ThemedText style={[styles.th, { flex: 1.8, color: palette.primary }]}>USER</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1.8, color: palette.primary }]}>EMAIL</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1.3, color: palette.primary }]}>PHONE</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, color: palette.primary }]}>ROLE</ThemedText>
                    <ThemedText style={[styles.th, { flex: 0.9, color: palette.primary }]}>STATUS</ThemedText>
                  </View>
                )}

                {filteredUsers.map((u) => (
                  <View key={u.id} style={[styles.tableRow, isMobile && styles.tableRowMobile]}>
                    <View style={{ flex: 1.8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={styles.avatarSm}><ThemedText style={[styles.avatarSmText, { color: palette.primary }]}>{u.name.charAt(0).toUpperCase()}</ThemedText></View>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={styles.rowPrimary}>{u.name}</ThemedText>
                        <ThemedText style={styles.rowSecondary}>Joined: {u.joinedAt || '2026'}</ThemedText>
                      </View>
                    </View>
                    <ThemedText style={[styles.rowSecondary, { flex: 1.8 }]}>{u.email}</ThemedText>
                    <ThemedText style={[styles.rowSecondary, { flex: 1.3 }]}>{u.phone || '—'}</ThemedText>
                     <View style={{ flex: 1 }}>
                      <View style={[
                        styles.pill,
                        u.role === 'admin'
                          ? { backgroundColor: '#FEF3C7' }
                          : { backgroundColor: '#FBE7EA', borderWidth: 1, borderColor: '#E5A9B2' },
                      ]}>
                        <ThemedText style={[
                          styles.pillText,
                          u.role === 'admin' ? { color: '#92400E' } : { color: '#8A1830' },
                        ]}>
                          {u.role === 'admin' ? 'Admin' : 'Customer'}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={{ flex: 0.9 }}>
                      <View style={[styles.stockPill, { backgroundColor: '#E7F5E1' }]}>
                        <View style={[styles.stockDot, { backgroundColor: '#2F6F1A' }]} />
                        <ThemedText style={[styles.stockPillText, { color: '#2F6F1A' }]}>Active</ThemedText>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* MESSAGES */}
          {tab === 'messages' && (
            <View style={styles.sectionGap}>
              <View style={[styles.msgSplit, isDesktop && styles.msgSplitDesktop]}>
                <View style={[styles.msgListCard, isDesktop && { flex: 0.85 }]}>
                  <View style={styles.searchPill}>
                    <SearchIcon size={16} color="#6E625B" />
                    <TextInput value={msgQuery} onChangeText={setMsgQuery} placeholder="Search messages..." placeholderTextColor="#8B7E74" style={styles.searchInput} />
                  </View>
                  <View style={{ gap: 8 }}>
                    {filteredMessages.map((msg) => {
                      const active = activeMessage?.id === msg.id;
                      return (
                        <Pressable key={msg.id} onPress={() => setSelectedMsgId(msg.id)} style={[styles.msgItemCard, active && { borderColor: palette.primary, backgroundColor: '#FBECE8' }]}>
                          <View style={styles.avatarSm}><ThemedText style={[styles.avatarSmText, { color: palette.primary }]}>{msg.name.charAt(0).toUpperCase()}</ThemedText></View>
                          <View style={{ flex: 1 }}>
                            <View style={styles.between}>
                              <ThemedText numberOfLines={1} style={styles.rowPrimary}>{msg.name}</ThemedText>
                              <ThemedText style={styles.rowSecondary}>{msg.createdAt}</ThemedText>
                            </View>
                            <ThemedText numberOfLines={1} style={styles.rowSecondary}>{msg.subject}</ThemedText>
                          </View>
                          {msg.status === 'New' && <View style={[styles.unreadDot, { backgroundColor: palette.primary }]} />}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={[styles.panelCard, isDesktop && { flex: 1.35 }]}>
                  {activeMessage ? (
                    <>
                      <View style={styles.between}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                          <View style={styles.avatarLg}><ThemedText style={[styles.avatarLgText, { color: palette.primary }]}>{activeMessage.name.charAt(0).toUpperCase()}</ThemedText></View>
                          <View style={{ flex: 1 }}>
                            <ThemedText style={styles.panelTitle}>{activeMessage.name}</ThemedText>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 2 }}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                <MailIcon size={13} color={palette.primary} />
                                <ThemedText style={styles.rowSecondary}>{activeMessage.email}</ThemedText>
                              </View>
                              {activeMessage.phone ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                  <PhoneIcon size={13} color={palette.primary} />
                                  <ThemedText style={styles.rowSecondary}>{activeMessage.phone}</ThemedText>
                                </View>
                              ) : null}
                            </View>
                          </View>
                        </View>
                        <Pressable onPress={() => markMessageReviewed(activeMessage.id)} style={[styles.pill, activeMessage.status === 'Reviewed' && { backgroundColor: '#E7F5E1' }]}>
                          <ThemedText style={[styles.pillText, activeMessage.status === 'Reviewed' && { color: '#2F6F1A' }]}>
                            {activeMessage.status === 'New' ? 'Mark Reviewed' : 'Reviewed ✓'}
                          </ThemedText>
                        </Pressable>
                      </View>
                      <ThemedText style={styles.msgSubject}>{activeMessage.subject}</ThemedText>
                      <ThemedText style={styles.msgBody}>{activeMessage.message}</ThemedText>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                        <Pressable
                          onPress={() => {
                            setReplyOpenId(replyOpenId === activeMessage.id ? null : activeMessage.id);
                            setReplyText('');
                          }}
                          style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary }]}>
                          <ThemedText style={styles.smallPrimaryText}>
                            {replyOpenId === activeMessage.id ? 'Close' : 'Reply'}
                          </ThemedText>
                        </Pressable>
                        <Pressable onPress={() => markMessageReviewed(activeMessage.id)} style={[styles.outlineBtn, { borderColor: palette.primary }]}>
                          <ThemedText style={[styles.outlineBtnText, { color: palette.primary }]}>{activeMessage.status === 'New' ? '✓ Mark as Reviewed' : 'Reviewed'}</ThemedText>
                        </Pressable>
                      </View>
                      {replyOpenId === activeMessage.id && (
                        <View style={{ marginTop: 12, gap: 8 }}>
                          <TextInput
                            value={replyText}
                            onChangeText={setReplyText}
                            multiline
                            placeholder={`Reply to ${activeMessage.email}`}
                            placeholderTextColor="#91847A"
                            style={{
                              minHeight: 94,
                              borderWidth: 1,
                              borderColor: '#DCCDBD',
                              borderRadius: 12,
                              paddingHorizontal: 14,
                              paddingVertical: 12,
                              backgroundColor: '#FFFCF8',
                              color: '#281F1A',
                              textAlignVertical: 'top',
                            }}
                          />
                          <Pressable
                            onPress={() => {
                              if (!replyText.trim()) {
                                showToast('Enter a reply before sending');
                                return;
                              }
                              markMessageReviewed(activeMessage.id);
                              showToast(`Reply prepared for ${activeMessage.email}`);
                              setReplyText('');
                              setReplyOpenId(null);
                            }}
                            style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary, alignSelf: 'flex-end' }]}>
                            <ThemedText style={styles.smallPrimaryText}>Send Reply</ThemedText>
                          </Pressable>
                        </View>
                      )}
                    </>
                  ) : (
                    <ThemedText style={styles.rowSecondary}>Select a message to view details.</ThemedText>
                  )}
                </View>
              </View>
            </View>
          )}

          {/* SETTINGS (Currency & Appearance) */}
          {tab === 'settings' && (
            <View style={styles.sectionGap}>
              <View style={styles.panelCard}>
                <ThemedText style={styles.panelTitle}>Currency Preference</ThemedText>
                <ThemedText style={styles.greetingSub}>Choose the display currency across Admin KPIs, Products, and Orders.</ThemedText>
                <View style={styles.chipRow}>
                  {(
                    [
                      { code: 'INR', label: 'INR (₹) — Indian Rupee' },
                      { code: 'LKR', label: 'LKR (Rs.) — Sri Lankan Rupee' },
                      { code: 'USD', label: 'USD ($) — US Dollar' },
                      { code: 'EUR', label: 'EUR (€) — Euro' },
                      { code: 'GBP', label: 'GBP (£) — British Pound' },
                    ] as { code: CurrencyCode; label: string }[]
                  ).map((c) => {
                    const active = currency === c.code;
                    return (
                      <Pressable
                        key={c.code}
                        onPress={() => { setCurrency(c.code); showToast(`Currency set to ${c.code}`); }}
                        style={[styles.chip, active && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                        <ThemedText style={[styles.chipText, active && { color: '#FFFFFF' }]}>{c.label}</ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.panelCard}>
                <ThemedText style={styles.panelTitle}>Dashboard Appearance</ThemedText>
                <ThemedText style={styles.greetingSub}>Choose a light or dark dashboard appearance.</ThemedText>
                <View style={styles.chipRow}>
                  {(['light', 'dark'] as const).map((mode) => {
                    const active = appearanceMode === mode;
                    return (
                      <Pressable
                        key={mode}
                        onPress={() => {
                          setAppearanceMode(mode);
                          setAdminTheme(mode === 'dark' ? 'midnight' : 'maroon');
                          showToast(`${mode === 'dark' ? 'Dark' : 'Light'} appearance enabled`);
                        }}
                        style={[
                          styles.themeCard,
                          active && {
                            borderColor: mode === 'dark' ? '#1E293B' : '#6E0A21',
                            backgroundColor: mode === 'dark' ? '#EEF2F7' : '#FFF7F2',
                          },
                        ]}>
                        <View
                          style={[
                            styles.themeSwatch,
                            { backgroundColor: mode === 'dark' ? '#1E293B' : '#6E0A21' },
                          ]}
                        />
                        <ThemedText style={styles.rowPrimary}>
                          {mode === 'dark' ? 'Dark' : 'Light'}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </View>

      {/* ================= POPUP MODALS ================= */}

      {/* 1. Product Add / Edit Modal */}
      <Modal visible={prodFormOpen} transparent animationType="fade" onRequestClose={() => setProdFormOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <View style={styles.modalHead}>
              <ThemedText style={styles.panelTitle}>{editingProdId ? 'Edit Product' : 'Add New Saree'}</ThemedText>
              <Pressable onPress={() => setProdFormOpen(false)} style={styles.modalClose}><CloseIcon size={17} color={CHARCOAL} /></Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <View style={styles.field}><ThemedText style={styles.label}>Product Name *</ThemedText><TextInput value={name} onChangeText={setName} style={styles.input} /></View>
              <View style={styles.row2}>
                <View style={styles.field}><ThemedText style={styles.label}>Product ID (Auto)</ThemedText><TextInput value={sku} onChangeText={setSku} placeholder="FH-001" style={styles.input} /></View>
                <View style={styles.field}><ThemedText style={styles.label}>Stock Qty</ThemedText><TextInput value={stock} onChangeText={setStock} keyboardType="numeric" style={styles.input} /></View>
              </View>
              <View style={styles.row3}>
                <View style={styles.field}><ThemedText style={styles.label}>Unit Price (₹) *</ThemedText><TextInput value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="18499" style={styles.input} /></View>
                <View style={styles.field}><ThemedText style={styles.label}>Unit MRP (₹)</ThemedText><TextInput value={mrp} onChangeText={setMrp} keyboardType="numeric" placeholder="22999" style={styles.input} /></View>
                <View style={styles.field}><ThemedText style={styles.label}>Unit Offer Label</ThemedText><TextInput value={offerText} onChangeText={setOfferText} placeholder="20% OFF" style={styles.input} /></View>
              </View>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Color Options (comma-separated)</ThemedText>
                <TextInput value={colorOptionsText} onChangeText={setColorOptionsText} placeholder="Royal Maroon, Antique Gold, Rose Pink" style={styles.input} />
              </View>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Category</ThemedText>
                <View style={styles.chipRow}>
                  {categories
                    .map((cat) => cat.name.toLowerCase())
                    .filter((cat, index, list) => !['all', 'collections'].includes(cat) && list.indexOf(cat) === index)
                    .map((cat) => (
                      <Pressable
                        key={cat}
                        onPress={() => setCategory(cat as Exclude<CategoryId, 'all' | 'collections'>)}
                        style={[
                          styles.chip,
                          category === cat && { backgroundColor: palette.primary, borderColor: palette.primary },
                        ]}>
                        <ThemedText style={[styles.chipText, category === cat && { color: '#FFFFFF' }]}>
                          {cat.toUpperCase()}
                        </ThemedText>
                      </Pressable>
                    ))}
                </View>
              </View>
              <View style={styles.row2}>
                <View style={styles.field}>
                  <ThemedText style={styles.label}>Collection</ThemedText>
                  <TextInput
                    value={collection}
                    onFocus={() => setActiveMetaField('collection')}
                    onChangeText={(text) => { setCollection(text); setActiveMetaField('collection'); }}
                    placeholder="Type or select a collection"
                    style={styles.input}
                  />
                  {activeMetaField === 'collection' && (
                    <View style={styles.chipRow}>
                      {[...new Set(products.map((p) => p.collection).filter(Boolean))]
                        .filter((value) => value.toLowerCase().includes(collection.toLowerCase()))
                        .slice(0, 6)
                        .map((value) => (
                          <Pressable key={value} onPress={() => { setCollection(value); setActiveMetaField(null); }} style={styles.chip}>
                            <ThemedText style={styles.chipText}>{value}</ThemedText>
                          </Pressable>
                        ))}
                    </View>
                  )}
                </View>
                <View style={styles.field}>
                  <ThemedText style={styles.label}>Fabric</ThemedText>
                  <TextInput
                    value={fabric}
                    onFocus={() => setActiveMetaField('fabric')}
                    onChangeText={(text) => { setFabric(text); setActiveMetaField('fabric'); }}
                    placeholder="Type or select a fabric"
                    style={styles.input}
                  />
                  {activeMetaField === 'fabric' && (
                    <View style={styles.chipRow}>
                      {[...new Set(products.map((p) => p.fabric).filter(Boolean))]
                        .filter((value) => value.toLowerCase().includes(fabric.toLowerCase()))
                        .slice(0, 6)
                        .map((value) => (
                          <Pressable key={value} onPress={() => { setFabric(value); setActiveMetaField(null); }} style={styles.chip}>
                            <ThemedText style={styles.chipText}>{value}</ThemedText>
                          </Pressable>
                        ))}
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.row2}>
                <View style={styles.field}>
                  <ThemedText style={styles.label}>Occasion</ThemedText>
                  <TextInput
                    value={occasion}
                    onFocus={() => setActiveMetaField('occasion')}
                    onChangeText={(text) => { setOccasion(text); setActiveMetaField('occasion'); }}
                    placeholder="Type or select an occasion"
                    style={styles.input}
                  />
                  {activeMetaField === 'occasion' && (
                    <View style={styles.chipRow}>
                      {[...new Set(products.flatMap((p) => (p.occasion ?? '').split(',').map((v) => v.trim()).filter(Boolean)))]
                        .filter((value) => value.toLowerCase().includes(occasion.toLowerCase()))
                        .slice(0, 6)
                        .map((value) => (
                          <Pressable key={value} onPress={() => { setOccasion(value); setActiveMetaField(null); }} style={styles.chip}>
                            <ThemedText style={styles.chipText}>{value}</ThemedText>
                          </Pressable>
                        ))}
                    </View>
                  )}
                </View>
                <View style={styles.field}>
                  <ThemedText style={styles.label}>Pattern / Weave</ThemedText>
                  <TextInput
                    value={weave}
                    onFocus={() => setActiveMetaField('weave')}
                    onChangeText={(text) => { setWeave(text); setActiveMetaField('weave'); }}
                    placeholder="Type or select a pattern"
                    style={styles.input}
                  />
                  {activeMetaField === 'weave' && (
                    <View style={styles.chipRow}>
                      {[...new Set(products.map((p) => p.weave).filter(Boolean))]
                        .filter((value) => value.toLowerCase().includes(weave.toLowerCase()))
                        .slice(0, 6)
                        .map((value) => (
                          <Pressable key={value} onPress={() => { setWeave(value); setActiveMetaField(null); }} style={styles.chip}>
                            <ThemedText style={styles.chipText}>{value}</ThemedText>
                          </Pressable>
                        ))}
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Main Image * (Upload, Max 5MB)</ThemedText>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  {imageUrl ? (
                    <Image source={{ uri: imageUrl }} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: '#F3EAE0' }} />
                  ) : null}
                  <Pressable
                    onPress={() => pickLocalImage((url, label) => { setImageUrl(url); setImageSizeLabel(label); })}
                    style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary, height: 42, borderRadius: 10 }]}>
                    <ThemedText style={styles.smallPrimaryText}>
                      {imageUrl ? 'Change Main Image (5MB)' : 'Upload Main Image (5MB)'}
                    </ThemedText>
                  </Pressable>
                </View>
                {imageSizeLabel && <ThemedText style={styles.rowSecondary}>Selected: {imageSizeLabel}</ThemedText>}
              </View>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Gallery Images ({galleryImages.length}/5 · Max 5MB each)</ThemedText>
                <Pressable
                  onPress={() => {
                    if (galleryImages.length >= 5) {
                      showToast('Maximum 5 gallery images allowed');
                      return;
                    }
                    pickLocalImage((url) => setGalleryImages((prev) => [...prev, url].slice(0, 5)));
                  }}
                  style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary, height: 42, borderRadius: 10, alignSelf: 'flex-start' }]}>
                  <ThemedText style={styles.smallPrimaryText}>+ Upload Gallery Image (5MB)</ThemedText>
                </Pressable>
                {galleryImages.length > 0 && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                    {galleryImages.map((uri, idx) => (
                      <View key={`${uri.slice(0, 24)}-${idx}`} style={{ position: 'relative' }}>
                        <Image source={{ uri }} contentFit="cover" style={{ width: 52, height: 52, borderRadius: 8, backgroundColor: '#F3EAE0' }} />
                        <Pressable
                          onPress={() => setGalleryImages((prev) => prev.filter((_, i) => i !== idx))}
                          style={{ position: 'absolute', top: -5, right: -5, width: 18, height: 18, borderRadius: 9, backgroundColor: '#9E2A35', alignItems: 'center', justifyContent: 'center' }}>
                          <ThemedText style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>×</ThemedText>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              <View style={styles.field}><ThemedText style={styles.label}>Description</ThemedText><TextInput value={description} onChangeText={setDescription} multiline style={[styles.input, { height: 70, paddingTop: 8 }]} /></View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                <Pressable onPress={handleSaveProduct} style={[styles.primaryBtn, { flex: 1, backgroundColor: palette.primary }]}>
                  <ThemedText style={styles.primaryBtnText}>{editingProdId ? 'Save Changes' : 'Create Product'}</ThemedText>
                </Pressable>
                <Pressable onPress={() => setProdFormOpen(false)} style={styles.outlineBtn}><ThemedText style={styles.outlineBtnText}>Cancel</ThemedText></Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 2. Product View Modal */}
      <Modal visible={Boolean(viewProduct)} transparent animationType="fade" onRequestClose={() => setViewProduct(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <View style={styles.modalHead}>
              <ThemedText style={styles.panelTitle}>Product Details</ThemedText>
              <Pressable onPress={() => setViewProduct(null)} style={styles.modalClose}><CloseIcon size={17} color={CHARCOAL} /></Pressable>
            </View>
            {viewProduct && (
              <View style={{ gap: 12 }}>
                <Image source={{ uri: viewProduct.image }} contentFit="cover" style={{ width: '100%', height: 210, borderRadius: 12 }} />
                <ThemedText style={styles.orderNum}>{viewProduct.name}</ThemedText>
                <ThemedText style={styles.rowSecondary}>SKU: {viewProduct.sku} · Category: {viewProduct.category.toUpperCase()} · Stock: {viewProduct.stock}</ThemedText>
                <ThemedText style={[styles.orderTotal, { color: palette.primary }]}>{formatPrice(viewProduct.price)}</ThemedText>
                <ThemedText style={styles.rowSecondary}>{viewProduct.description}</ThemedText>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 3. Delete Product Confirmation Modal */}
      <Modal visible={Boolean(deleteProdTarget)} transparent animationType="fade" onRequestClose={() => setDeleteProdTarget(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { maxWidth: 400 }]}>
            <ThemedText style={styles.panelTitle}>Delete Product?</ThemedText>
            <ThemedText style={styles.rowSecondary}>Are you sure you want to delete &quot;{deleteProdTarget?.name}&quot;? This cannot be undone.</ThemedText>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <Pressable onPress={async () => { if (deleteProdTarget) await deleteProduct(deleteProdTarget.id); setDeleteProdTarget(null); }} style={[styles.primaryBtn, { flex: 1, backgroundColor: '#9E2A35' }]}>
                <ThemedText style={styles.primaryBtnText}>Delete</ThemedText>
              </Pressable>
              <Pressable onPress={() => setDeleteProdTarget(null)} style={styles.outlineBtn}><ThemedText style={styles.outlineBtnText}>Cancel</ThemedText></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* 4. Category Add / Edit Modal */}
      <Modal visible={catFormOpen} transparent animationType="fade" onRequestClose={() => setCatFormOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { maxWidth: 440 }]}>
            <View style={styles.modalHead}>
              <ThemedText style={styles.panelTitle}>{editingCatId ? 'Edit Category' : 'Add Category'}</ThemedText>
              <Pressable onPress={() => setCatFormOpen(false)} style={styles.modalClose}><CloseIcon size={17} color={CHARCOAL} /></Pressable>
            </View>
            <View style={{ gap: 12 }}>
              <View style={styles.field}><ThemedText style={styles.label}>Category Name *</ThemedText><TextInput value={catName} onChangeText={setCatName} placeholder="e.g. Kanchipuram Silk" style={styles.input} /></View>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Category Image (Max 5MB) *</ThemedText>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  {catImage ? (
                    <Image source={{ uri: catImage }} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: '#F3EAE0' }} />
                  ) : null}
                  <Pressable
                    onPress={() => pickLocalImage((url, label) => { setCatImage(url); setCatImageSizeLabel(label); })}
                    style={[styles.smallPrimaryBtn, { backgroundColor: palette.primary, height: 42, borderRadius: 10 }]}>
                    <ThemedText style={styles.smallPrimaryText}>Upload (5MB)</ThemedText>
                  </Pressable>
                </View>
                {catImageSizeLabel && <ThemedText style={styles.rowSecondary}>Selected: {catImageSizeLabel}</ThemedText>}
              </View>
              <View style={styles.field}><ThemedText style={styles.label}>Starting Price (₹) *</ThemedText><TextInput value={catPrice} onChangeText={setCatPrice} keyboardType="numeric" placeholder="5499" style={styles.input} /></View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                <Pressable onPress={handleSaveCategory} style={[styles.primaryBtn, { flex: 1, backgroundColor: palette.primary }]}>
                  <ThemedText style={styles.primaryBtnText}>{editingCatId ? 'Save Category' : 'Create Category'}</ThemedText>
                </Pressable>
                <Pressable onPress={() => setCatFormOpen(false)} style={styles.outlineBtn}><ThemedText style={styles.outlineBtnText}>Cancel</ThemedText></Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* 5. Delete Category Modal */}
      <Modal visible={Boolean(deleteCatTarget)} transparent animationType="fade" onRequestClose={() => setDeleteCatTarget(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { maxWidth: 400 }]}>
            <ThemedText style={styles.panelTitle}>Delete Category?</ThemedText>
            <ThemedText style={styles.rowSecondary}>Remove &quot;{deleteCatTarget?.name}&quot; from categories?</ThemedText>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <Pressable onPress={() => { if (deleteCatTarget) deleteCategory(deleteCatTarget.id); setDeleteCatTarget(null); }} style={[styles.primaryBtn, { flex: 1, backgroundColor: '#9E2A35' }]}>
                <ThemedText style={styles.primaryBtnText}>Delete</ThemedText>
              </Pressable>
              <Pressable onPress={() => setDeleteCatTarget(null)} style={styles.outlineBtn}><ThemedText style={styles.outlineBtnText}>Cancel</ThemedText></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* 6. Inventory Adjustment Reason Modal */}
      <Modal visible={Boolean(invModal)} transparent animationType="fade" onRequestClose={() => setInvModal(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { maxWidth: 430 }]}>
            <View style={styles.modalHead}>
              <ThemedText style={styles.panelTitle}>Stock Adjustment Reason</ThemedText>
              <Pressable onPress={() => setInvModal(null)} style={styles.modalClose}><CloseIcon size={17} color={CHARCOAL} /></Pressable>
            </View>
            {invModal && (
              <View style={{ gap: 12 }}>
                <ThemedText style={styles.rowPrimary}>
                  {invModal.product.name} ({invModal.delta >= 0 ? `+${invModal.delta}` : invModal.delta})
                </ThemedText>
                <View style={styles.chipRow}>
                  {ADJUST_REASONS.map((r) => (
                    <Pressable key={r} onPress={() => setInvReason(r)} style={[styles.miniChip, invReason === r && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                      <ThemedText style={[styles.miniChipText, invReason === r && { color: '#FFFFFF' }]}>{r}</ThemedText>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.field}>
                  <ThemedText style={styles.label}>Custom Reason / Note</ThemedText>
                  <TextInput value={invReason} onChangeText={setInvReason} style={styles.input} />
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Pressable
                    onPress={async () => {
                      await adjustStock(invModal.product.id, invModal.delta, invReason.trim() || 'Manual adjustment');
                      setInvModal(null);
                    }}
                    style={[styles.primaryBtn, { flex: 1, backgroundColor: palette.primary }]}>
                    <ThemedText style={styles.primaryBtnText}>Confirm Adjustment</ThemedText>
                  </Pressable>
                  <Pressable onPress={() => setInvModal(null)} style={styles.outlineBtn}><ThemedText style={styles.outlineBtnText}>Cancel</ThemedText></Pressable>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 7. Order Details Modal */}
      <Modal visible={Boolean(viewOrder)} transparent animationType="fade" onRequestClose={() => setViewOrder(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <View style={styles.modalHead}>
              <ThemedText style={styles.panelTitle}>Order {viewOrder?.orderNumber}</ThemedText>
              <Pressable onPress={() => setViewOrder(null)} style={styles.modalClose}><CloseIcon size={17} color={CHARCOAL} /></Pressable>
            </View>
            {viewOrder && (
              <View style={{ gap: 12 }}>
                <ThemedText style={styles.rowPrimary}>{viewOrder.customerName} ({viewOrder.customerEmail})</ThemedText>
                <ThemedText style={styles.rowSecondary}>Ship to: {viewOrder.shippingAddress.street}, {viewOrder.shippingAddress.city} - {viewOrder.shippingAddress.pincode}</ThemedText>
                <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#EFE4D6', paddingVertical: 10, gap: 6 }}>
                  {viewOrder.items.map((item) => (
                    <ThemedText key={item.key} style={styles.rowSecondary}>• {item.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}</ThemedText>
                  ))}
                </View>
                <ThemedText style={[styles.orderTotal, { color: palette.primary }]}>Total: {formatPrice(viewOrder.total)} ({viewOrder.paymentMethod})</ThemedText>
                <ThemedText style={styles.label}>Update Status (Cancelling reverses product stock):</ThemedText>
                <View style={styles.chipRow}>
                  {ORDER_STATUSES.map((st) => {
                    const active = viewOrder.status === st;
                    return (
                      <Pressable
                        key={st}
                        onPress={async () => {
                          await updateOrderStatus(viewOrder.id, st);
                          setViewOrder((prev) => (prev ? { ...prev, status: st } : null));
                        }}
                        style={[styles.miniChip, active && { backgroundColor: palette.primary, borderColor: palette.primary }]}>
                        <ThemedText style={[styles.miniChipText, active && { color: '#FFFFFF', fontWeight: '700' }]}>{st}</ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  fixedSidebar: { width: 244, height: '100%', paddingTop: 18, paddingHorizontal: 14, paddingBottom: 16, position: 'relative', overflow: 'hidden' },
  sidebarMandala: { position: 'absolute', left: -24, bottom: -24 },
  sideBrandBox: { paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(242,202,133,0.22)', marginBottom: 14, alignItems: 'flex-start', gap: 8 },
  sideLogoPlate: { backgroundColor: CREAM, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  sideLogo: { width: 132, height: 42 },
  sideSubtitle: { color: '#F2CA85', fontSize: 10, fontWeight: '700', letterSpacing: 1.6 },
  sideNavList: { gap: 6, paddingBottom: 20 },
  sideBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 12 },
  sideBtnActive: { backgroundColor: '#F8EBD7' },
  sideText: { flex: 1, color: '#F9EDE2', fontSize: 13.5, fontWeight: '700' },
  sideBadge: { backgroundColor: '#F9EDE2', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  sideBadgeText: { color: '#560718', fontSize: 11, fontWeight: '800' },
  sideBottom: { paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(242,202,133,0.22)' },
  sideLogoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(242,202,133,0.14)', borderWidth: 1, borderColor: 'rgba(242,202,133,0.38)', borderRadius: 12, paddingVertical: 10 },
  sideLogoutText: { color: '#F2CA85', fontSize: 13, fontWeight: '700' },

  mainArea: { flex: 1, height: '100%' },
  topBar: { paddingVertical: 14, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  topBarMobile: { paddingVertical: 12, paddingHorizontal: 14 },
  topBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  kicker: { color: '#F2CA85', fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },
  title: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: '#FFFFFF' },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusChipText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '600' },
  logoutChip: { padding: 8, borderRadius: 999, backgroundColor: 'rgba(242,202,133,0.14)', borderWidth: 1, borderColor: 'rgba(242,202,133,0.38)' },

  mobileTabsScroll: { flexGrow: 0, flexShrink: 0, backgroundColor: '#FFF9F2', borderBottomWidth: 1, borderBottomColor: '#EFE4D6' },
  mobileTabs: { gap: 8, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center' },
  mTab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: '#DFD0BF', backgroundColor: '#FFFFFF', alignSelf: 'center' },
  mTabText: { color: '#3A2E28', fontSize: 12, fontWeight: '700' },

  workspaceScroll: { flex: 1 },
  workspace: { padding: 24, gap: 18, maxWidth: 1240, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  workspaceMobile: { padding: 14, gap: 14, paddingBottom: 36 },
  sectionGap: { gap: 18 },

  greetingRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, zIndex: 30 },
  greetingTitle: { fontFamily: 'serif', fontSize: 25, fontWeight: '700' },
  greetingSub: { color: '#6E625B', fontSize: 13, marginTop: 2 },
  datePill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5D8C9', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  dateText: { color: CHARCOAL, fontSize: 12, fontWeight: '600' },
  dateDropdown: { position: 'absolute', top: 40, right: 0, minWidth: 215, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5D8C9', paddingVertical: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 8 },
  dateOption: { paddingHorizontal: 14, paddingVertical: 9 },
  dateOptionText: { fontSize: 12.5, color: CHARCOAL, fontWeight: '600' },

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  kpiCard: { flex: 1, minWidth: 165, borderRadius: 16, borderWidth: 1, borderColor: '#EDE0D1', padding: 16, gap: 10 },
  kpiTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kpiIconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FBECE8', alignItems: 'center', justifyContent: 'center' },
  kpiLabel: { color: '#6E625B', fontSize: 12, fontWeight: '700', flex: 1 },
  kpiVal: { fontFamily: 'serif', fontSize: 27, fontWeight: '700' },
  kpiValSm: { fontFamily: 'serif', fontSize: 22, fontWeight: '700' },
  trendPill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  trendText: { fontSize: 11, fontWeight: '700' },

  chartsRow: { gap: 16 },
  chartsRowDesktop: { flexDirection: 'row', alignItems: 'stretch' },
  panelCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EDE0D1', padding: 18, gap: 14 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  panelTitle: { fontFamily: 'serif', fontSize: 19, fontWeight: '700', color: CHARCOAL },
  totalPill: { backgroundColor: '#F8E8E5', paddingHorizontal: 11, paddingVertical: 4, borderRadius: 999 },
  totalPillText: { fontSize: 11.5, fontWeight: '700' },
  donutWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: 18, paddingVertical: 6 },
  donutCenter: { position: 'absolute', alignItems: 'center' },
  donutCount: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: CHARCOAL },
  donutLabel: { fontSize: 11.5, color: '#6E625B', fontWeight: '600' },
  legendCol: { flex: 1, gap: 8, minWidth: 150 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 9, height: 9, borderRadius: 4.5 },
  legendLabel: { flex: 1, fontSize: 12.5, color: CHARCOAL, fontWeight: '600' },
  legendVal: { fontSize: 12, color: '#6E625B', fontWeight: '600' },
  chartXAxis: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, marginTop: 4 },
  chartAxisText: { fontSize: 10.5, color: '#7A6D64' },

  filterToolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  searchPill: { flex: 1, minWidth: 220, height: 42, borderRadius: 21, borderWidth: 1, borderColor: '#E2D4C5', backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8 },
  searchInput: { flex: 1, height: '100%', fontSize: 13, color: CHARCOAL },
  tableCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EDE0D1', overflow: 'hidden' },
  tableHead: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FBECE8', paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  th: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F3EAE0', gap: 10 },
  tableRowMobile: { flexDirection: 'column', alignItems: 'stretch' },
  catBadge: { alignSelf: 'flex-start', backgroundColor: '#F8E8E5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  catBadgeText: { fontSize: 11.5, fontWeight: '700', textTransform: 'capitalize' },
  stockPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  stockDot: { width: 7, height: 7, borderRadius: 3.5 },
  stockPillText: { fontSize: 11.5, fontWeight: '700' },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  catCard: { width: '31.5%', minWidth: 220, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EDE0D1', overflow: 'hidden' },
  catImg: { width: '100%', height: 150, backgroundColor: '#F3EAE0' },
  catBody: { padding: 14, gap: 4 },

  orderCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EDE0D1', padding: 16, gap: 12 },
  orderMainRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  orderCardImg: { width: 64, height: 74, borderRadius: 10, backgroundColor: '#F3EAE0' },
  orderNum: { fontFamily: 'serif', fontSize: 17, fontWeight: '700', color: CHARCOAL },
  orderTotal: { fontFamily: 'serif', fontSize: 20, fontWeight: '700' },
  viewDetailsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#DFC9B6', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: CREAM },
  viewDetailsText: { fontSize: 12, fontWeight: '700' },

  msgSplit: { gap: 16 },
  msgSplitDesktop: { flexDirection: 'row', alignItems: 'flex-start' },
  msgListCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#EDE0D1', padding: 14, gap: 12 },
  msgItemCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderRadius: 12, borderWidth: 1, borderColor: '#EFE4D6', backgroundColor: '#FFFDF9' },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  avatarLg: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FBECE8', alignItems: 'center', justifyContent: 'center' },
  avatarLgText: { fontSize: 18, fontWeight: '800' },
  msgSubject: { fontFamily: 'serif', fontSize: 19, fontWeight: '700', color: CHARCOAL },
  msgBody: { color: '#3A2E28', fontSize: 13.5, lineHeight: 20, backgroundColor: CREAM, padding: 14, borderRadius: 12 },

  themeCard: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: '#E5D8C9', backgroundColor: '#FFFFFF' },
  themeSwatch: { width: 20, height: 20, borderRadius: 10 },

  paginationRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 4 },
  pageArrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3D5C7', alignItems: 'center', justifyContent: 'center' },
  pageBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3D5C7', alignItems: 'center', justifyContent: 'center' },
  pageText: { fontSize: 12.5, fontWeight: '700', color: CHARCOAL },

  recentOrderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F3EAE0' },
  orderThumb: { width: 42, height: 48, borderRadius: 8, backgroundColor: '#F3EAE0' },
  eyeCircle: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#E5D8C9', alignItems: 'center', justifyContent: 'center', backgroundColor: CREAM },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  linkText: { fontSize: 12.5, fontWeight: '700' },
  thumb: { width: 46, height: 54, borderRadius: 8, backgroundColor: '#F3EAE0' },
  rowPrimary: { fontSize: 13.5, fontWeight: '700', color: CHARCOAL },
  rowSecondary: { fontSize: 11.5, color: '#7A6D64', marginTop: 2 },
  rowPrice: { fontSize: 14.5, fontWeight: '800' },
  pill: { alignSelf: 'flex-start', backgroundColor: '#FBECE8', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 11, fontWeight: '700' },
  iconAction: { padding: 7, borderRadius: 8, backgroundColor: CREAM, borderWidth: 1, borderColor: '#EFE3D5' },
  row2: { flexDirection: 'row', gap: 12 },
  row3: { flexDirection: 'row', gap: 10 },
  field: { flex: 1, gap: 5 },
  label: { fontSize: 12, fontWeight: '700', color: '#4E413A' },
  input: { height: 42, borderRadius: 10, borderWidth: 1, borderColor: '#DEC9AD', backgroundColor: '#FFFDF9', paddingHorizontal: 12, fontSize: 13, color: CHARCOAL },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: '#DFD0BF', backgroundColor: '#FFFFFF' },
  chipText: { fontSize: 11, fontWeight: '700', color: '#4E413A' },
  miniChip: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: '#E4D6C8', backgroundColor: '#FFFDF9' },
  miniChipText: { fontSize: 11, fontWeight: '600', color: '#5A4F48' },
  stockStepper: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DEC9AD', borderRadius: 999, backgroundColor: '#FFFDF9' },
  stepBtn: { width: 30, height: 28, alignItems: 'center', justifyContent: 'center' },
  stepVal: { minWidth: 28, textAlign: 'center', fontSize: 13.5, fontWeight: '800', color: CHARCOAL },
  avatarSm: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FBECE8', alignItems: 'center', justifyContent: 'center' },
  avatarSmText: { fontSize: 15, fontWeight: '800' },
  smallPrimaryBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  smallPrimaryText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  primaryBtn: { borderRadius: 22, paddingHorizontal: 22, height: 44, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  outlineBtn: { borderWidth: 1.5, borderColor: '#6E0A21', borderRadius: 22, paddingHorizontal: 22, height: 44, alignItems: 'center', justifyContent: 'center' },
  outlineBtnText: { color: '#6E0A21', fontSize: 13.5, fontWeight: '700' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(26, 8, 13, 0.56)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalBox: { width: '100%', maxWidth: 520, maxHeight: '88%', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 22, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.25, shadowRadius: 24, elevation: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalClose: { width: 32, height: 32, borderRadius: 16, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center' },
});
