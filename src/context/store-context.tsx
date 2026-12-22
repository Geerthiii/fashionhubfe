import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartModal } from '@/components/cart-modal';
import { CheckCircleIcon } from '@/components/header-icons';
import { ThemedText } from '@/components/themed-text';
import {
  AddressItem,
  CartItem,
  ContactMessage,
  OrderItemRecord,
  OrderStatus,
  ProductItem,
  UserProfile,
} from '@/data/home-data';

export type CurrencyCode = 'INR' | 'LKR' | 'USD' | 'EUR' | 'GBP';
export type AdminThemeId = 'maroon' | 'midnight' | 'ivory' | 'emerald';

export type AdminCategory = {
  id: string;
  name: string;
  image: string;
  price: number;
};

export type StockAdjustmentLog = {
  id: string;
  productId: string;
  productName: string;
  delta: number;
  reason: string;
  createdAt: string;
};

const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  INR: { symbol: '₹', rate: 1 },
  LKR: { symbol: 'Rs. ', rate: 3.55 },
  USD: { symbol: '$', rate: 0.012 },
  EUR: { symbol: '€', rate: 0.011 },
  GBP: { symbol: '£', rate: 0.0095 },
};

const INITIAL_ADMIN_CATEGORIES: AdminCategory[] = [];
import { api } from '@/services/api';

const STORAGE_KEY = 'fashionhub_store_v1';

type PersistedState = {
  token: string | null;
  user: UserProfile | null;
  cartItems: CartItem[];
  wishlistIds: string[];
  products: ProductItem[];
  orders: OrderItemRecord[];
  users: UserProfile[];
  contactMessages: ContactMessage[];
};

function readPersistedState(): Partial<PersistedState> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function writePersistedState(state: PersistedState) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota/private-mode errors
  }
}

type StoreContextValue = {
  // Backend connection state
  apiConnected: boolean;

  // Auth / User
  user: UserProfile | null;
  token: string | null;
  isAdmin: boolean;
  login: (
    email: string,
    password: string,
    requiredRole?: 'customer' | 'admin',
  ) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (payload: { name: string; phone: string }) => Promise<void>;
  addAddress: (address: Omit<AddressItem, 'id'>) => Promise<void>;
  removeAddress: (addressId: string) => Promise<void>;

  // Products
  products: ProductItem[];
  getProductById: (id: string) => ProductItem | undefined;
  addProduct: (product: Omit<ProductItem, 'id'>) => Promise<ProductItem>;
  updateProduct: (id: string, patch: Partial<ProductItem>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  adjustStock: (id: string, delta: number, reason?: string) => Promise<void>;
  stockLogs: StockAdjustmentLog[];

  // Categories
  categories: AdminCategory[];
  addCategory: (cat: Omit<AdminCategory, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<AdminCategory>) => void;
  deleteCategory: (id: string) => void;

  // Currency & Appearance
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountInInr: number) => string;
  adminTheme: AdminThemeId;
  setAdminTheme: (theme: AdminThemeId) => void;

  // Cart
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (
    product: Pick<ProductItem, 'id' | 'name' | 'price' | 'image'>,
    options?: { quantity?: number; variantLabel?: string; openModal?: boolean },
  ) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  // Wishlist
  wishlistIds: string[];
  wishlistCount: number;
  wishlistProducts: ProductItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Pick<ProductItem, 'id' | 'name'>) => void;
  clearWishlist: () => void;

  // Orders
  orders: OrderItemRecord[];
  myOrders: OrderItemRecord[];
  placeCodOrder: (payload: {
    shippingAddress: AddressItem;
    customerEmail: string;
    couponCode?: string;
    discount?: number;
  }) => Promise<OrderItemRecord>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;

  // Admin directories & Contact
  users: UserProfile[];
  contactMessages: ContactMessage[];
  submitContactMessage: (payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  markMessageReviewed: (id: string) => void;

  // Search/Toast
  showToast: (message: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [hydrated, setHydrated] = useState(false);

  const [apiConnected, setApiConnected] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItemRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [categories, setCategories] = useState<AdminCategory[]>(INITIAL_ADMIN_CATEGORIES);
  const [stockLogs, setStockLogs] = useState<StockAdjustmentLog[]>([]);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [adminTheme, setAdminTheme] = useState<AdminThemeId>('maroon');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted state on web client after mount (SSR-safe, avoids hydration mismatch)
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const saved = readPersistedState();
      if (saved.token !== undefined) setToken(saved.token);
      if (saved.user !== undefined) setUser(saved.user);
      if (Array.isArray(saved.cartItems)) setCartItems(saved.cartItems);
      if (Array.isArray(saved.wishlistIds)) setWishlistIds(saved.wishlistIds);
      if (Array.isArray(saved.products) && saved.products.length > 0) {
        setProducts(saved.products);
      }
      if (Array.isArray(saved.orders) && saved.orders.length > 0) {
        setOrders(saved.orders);
      }
      if (Array.isArray(saved.users) && saved.users.length > 0) {
        setUsers(saved.users);
      }
      if (Array.isArray(saved.contactMessages) && saved.contactMessages.length > 0) {
        setContactMessages(saved.contactMessages);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist to web localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    writePersistedState({
      token,
      user,
      cartItems,
      wishlistIds,
      products,
      orders,
      users,
      contactMessages,
    });
  }, [hydrated, token, user, cartItems, wishlistIds, products, orders, users, contactMessages]);

  // Try syncing live products from Express + MongoDB Atlas backend if running
  useEffect(() => {
    let active = true;
    api
      .getProducts()
      .then((res) => {
        if (!active) return;
        setApiConnected(true);
        if (Array.isArray(res.products) && res.products.length > 0) {
          setProducts(res.products);
        } else {
          setProducts([]);
        }
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getCategories()
      .then((res) => {
        if (active && Array.isArray(res.categories) && res.categories.length > 0) {
          setCategories(res.categories);
        } else if (active) {
          setCategories([]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Sync admin data from MongoDB after an authenticated admin session is restored.
  useEffect(() => {
    if (!token || !apiConnected || !user || user.role !== 'admin') return;
    let active = true;

    Promise.all([
      api.getAdminUsers(token),
      api.getAdminMessages(token),
      api.getAllOrders(token),
    ])
      .then(([usersRes, messagesRes, ordersRes]) => {
        if (!active) return;
        setUsers(usersRes.users);
        setContactMessages(messagesRes.messages);
        setOrders(ordersRes.orders);
      })
      .catch(() => {
        // Keep the existing persisted/demo state if admin data is temporarily unavailable.
      });

    return () => {
      active = false;
    };
  }, [apiConnected, token, user]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );
  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );
  const wishlistCount = wishlistIds.length;
  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds],
  );
  const isAdmin = user?.role === 'admin';

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products],
  );

  // Auth actions (API first, seamless demo fallback)
  const login = useCallback(
    async (email: string, password: string, requiredRole?: 'customer' | 'admin') => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }
      try {
        const res = await api.login(normalized, password);
        if (requiredRole === 'admin' && res.user.role !== 'admin') {
          return { ok: false, error: 'Access denied. Administrator credentials required.' };
        }
        if (requiredRole === 'customer' && res.user.role === 'admin') {
          return { ok: false, error: 'Invalid email or password.' };
        }
        setToken(res.token);
        setUser(res.user);
        setApiConnected(true);
        showToast(`Welcome back, ${res.user.name}!`);
        return { ok: true };
      } catch {
        // Fallback demo auth when backend is not yet started
        const existing = users.find((u) => u.email.toLowerCase() === normalized);
        if (existing) {
          if (
            (normalized === 'admin@fashionhub.com' && password !== 'admin123') ||
            (normalized === 'priya@fashionhub.com' && password !== 'priya123')
          ) {
            return {
              ok: false,
              error: 'Incorrect password.',
            };
          }
          if (requiredRole === 'admin' && existing.role !== 'admin') {
            return { ok: false, error: 'Access denied. Administrator credentials required.' };
          }
          if (requiredRole === 'customer' && existing.role === 'admin') {
            return { ok: false, error: 'Invalid email or password.' };
          }
          setToken(`demo-token-${existing.id}`);
          setUser(existing);
          showToast(`Welcome back, ${existing.name}!`);
          return { ok: true };
        }
        return { ok: false, error: 'Invalid email or password.' };
      }
    },
    [showToast, users],
  );

  const register = useCallback(
    async (payload: { name: string; email: string; phone: string; password: string }) => {
      const normalized = payload.email.trim().toLowerCase();
      try {
        const res = await api.register({ ...payload, email: normalized });
        setToken(res.token);
        setUser(res.user);
        setUsers((prev) => [res.user, ...prev.filter((u) => u.email !== res.user.email)]);
        setApiConnected(true);
        showToast(`Welcome to FashionHub, ${res.user.name}!`);
        return { ok: true };
      } catch {
        if (users.some((u) => u.email.toLowerCase() === normalized)) {
          return { ok: false, error: 'An account with this email already exists.' };
        }
        const newUser: UserProfile = {
          id: `user-${Date.now()}`,
          name: payload.name.trim(),
          email: normalized,
          phone: payload.phone.trim(),
          role: 'customer',
          joinedAt: new Date().toISOString().slice(0, 10),
          addresses: [],
        };
        setUsers((prev) => [newUser, ...prev]);
        setUser(newUser);
        setToken(`demo-token-${newUser.id}`);
        showToast(`Account created for ${newUser.name}!`);
        return { ok: true };
      }
    },
    [showToast, users],
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    showToast('Signed out successfully');
  }, [showToast]);

  const updateProfile = useCallback(
    async (payload: { name: string; phone: string }) => {
      if (!user) return;
      const updated: UserProfile = { ...user, ...payload };
      setUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      if (token && apiConnected) {
        await api.updateProfile(token, payload).catch(() => {});
      }
      showToast('Profile updated');
    },
    [apiConnected, showToast, token, user],
  );

  const addAddress = useCallback(
    async (address: Omit<AddressItem, 'id'>) => {
      if (!user) return;
      const newAddr: AddressItem = { ...address, id: `addr-${Date.now()}` };
      const updated: UserProfile = { ...user, addresses: [...user.addresses, newAddr] };
      setUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      if (token && apiConnected) {
        await api.addAddress(token, address).catch(() => {});
      }
      showToast('Address saved');
    },
    [apiConnected, showToast, token, user],
  );

  const removeAddress = useCallback(
    async (addressId: string) => {
      if (!user) return;
      const updated: UserProfile = {
        ...user,
        addresses: user.addresses.filter((a) => a.id !== addressId),
      };
      setUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      if (token && apiConnected) {
        await api.removeAddress(token, addressId).catch(() => {});
      }
      showToast('Address removed');
    },
    [apiConnected, showToast, token, user],
  );

  // Cart actions
  const addToCart = useCallback(
    (
      product: Pick<ProductItem, 'id' | 'name' | 'price' | 'image'>,
      options?: { quantity?: number; variantLabel?: string; openModal?: boolean },
    ) => {
      const qty = options?.quantity ?? 1;
      const variantLabel = options?.variantLabel;
      const key = variantLabel ? `${product.id}-${variantLabel}` : product.id;

      setCartItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + qty } : item,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: qty,
            variantLabel,
          },
        ];
      });

      if (options?.openModal) {
        setCartOpen(true);
      } else {
        showToast(`Added "${product.name}" to bag`);
      }
    },
    [showToast],
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback(
    (key: string) => {
      setCartItems((prev) => prev.filter((item) => item.key !== key));
      showToast('Removed item from bag');
    },
    [showToast],
  );

  const clearCart = useCallback(() => setCartItems([]), []);

  // Wishlist actions
  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const toggleWishlist = useCallback(
    (product: Pick<ProductItem, 'id' | 'name'>) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        showToast(
          exists
            ? `Removed "${product.name}" from wishlist`
            : `Saved "${product.name}" to wishlist`,
        );
        return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
      });
    },
    [showToast],
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
    showToast('Wishlist cleared');
  }, [showToast]);

  // Product CRUD (Admin)
  const addProduct = useCallback(
    async (product: Omit<ProductItem, 'id'>) => {
      const localProduct: ProductItem = { ...product, id: `prod-${Date.now()}` };
      if (token && apiConnected) {
        try {
          const res = await api.createProduct(token, product);
          setProducts((prev) => [res.product, ...prev]);
          showToast('Product added to catalog');
          return res.product;
        } catch {
          // fallback below
        }
      }
      setProducts((prev) => [localProduct, ...prev]);
      showToast('Product added to catalog');
      return localProduct;
    },
    [apiConnected, showToast, token],
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<ProductItem>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      if (token && apiConnected) {
        await api.updateProduct(token, id, patch).catch(() => {});
      }
      showToast('Product updated');
    },
    [apiConnected, showToast, token],
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setWishlistIds((prev) => prev.filter((wid) => wid !== id));
      if (token && apiConnected) {
        await api.deleteProduct(token, id).catch(() => {});
      }
      showToast('Product deleted');
    },
    [apiConnected, showToast, token],
  );

  const adjustStock = useCallback(
    async (id: string, delta: number, reason = 'Manual adjustment') => {
      let nextStock = 0;
      let targetName = '';
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          targetName = p.name;
          nextStock = Math.max(0, p.stock + delta);
          return { ...p, stock: nextStock };
        }),
      );
      if (targetName) {
        setStockLogs((prev) => [
          {
            id: `log-${Date.now()}`,
            productId: id,
            productName: targetName,
            delta,
            reason,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
      }
      if (token && apiConnected) {
        await api.updateProduct(token, id, { stock: nextStock }).catch(() => {});
      }
      showToast(`Stock updated (${delta >= 0 ? `+${delta}` : delta}): ${reason}`);
    },
    [apiConnected, showToast, token],
  );

  // Category CRUD
  const addCategory = useCallback(
    (cat: Omit<AdminCategory, 'id'>) => {
      void (async () => {
        if (token && apiConnected) {
          try {
            const res = await api.createCategory(token, cat);
            setCategories((prev) => [res.category, ...prev]);
            showToast(`Category "${cat.name}" added`);
            return;
          } catch {}
        }
        setCategories((prev) => [{ ...cat, id: `cat-${Date.now()}` }, ...prev]);
        showToast(`Category "${cat.name}" added locally`);
      })();
    },
    [apiConnected, showToast, token],
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<AdminCategory>) => {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      if (token && apiConnected) {
        void api.updateCategory(token, id, patch).catch(() => {});
      }
      showToast('Category updated');
    },
    [apiConnected, showToast, token],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (token && apiConnected) {
        void api.deleteCategory(token, id).catch(() => {});
      }
      showToast('Category deleted');
    },
    [apiConnected, showToast, token],
  );

  const formatPrice = useCallback(
    (amountInInr: number) => {
      const cfg = CURRENCY_RATES[currency];
      const converted = Math.round(amountInInr * cfg.rate);
      return `${cfg.symbol}${converted.toLocaleString('en-IN')}`;
    },
    [currency],
  );

  // Orders
  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) => o.customerEmail.toLowerCase() === user.email.toLowerCase(),
    );
  }, [orders, user]);

  const placeCodOrder = useCallback(
    async (payload: {
      shippingAddress: AddressItem;
      customerEmail: string;
      couponCode?: string;
      discount?: number;
    }) => {
      const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const discount = payload.discount ?? 0;
      const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
      const total = Math.max(0, subtotal - discount + shipping);

      if (apiConnected) {
        try {
          const res = await api.createOrder(token, {
            customerName: payload.shippingAddress.fullName,
            customerEmail: payload.customerEmail,
            shippingAddress: payload.shippingAddress,
            items: cartItems,
            paymentMethod: 'COD',
            couponCode: payload.couponCode,
          });
          setOrders((prev) => [res.order, ...prev]);
          setCartItems([]);
          showToast(`Order ${res.order.orderNumber} placed!`);
          return res.order;
        } catch {
          // fallback below
        }
      }

      const newOrder: OrderItemRecord = {
        id: `ord-${Date.now()}`,
        orderNumber: `FH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: new Date().toISOString().slice(0, 10),
        customerName: payload.shippingAddress.fullName,
        customerEmail: payload.customerEmail,
        status: 'Pending',
        paymentMethod: 'COD',
        paymentStatus: 'Pending on Delivery',
        shippingAddress: payload.shippingAddress,
        items: cartItems,
        subtotal,
        discount,
        shipping,
        total,
        couponCode: payload.couponCode,
      };

      // Decrement inventory locally for ordered items
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = cartItems
            .filter((item) => item.productId === prod.id)
            .reduce((sum, item) => sum + item.quantity, 0);
          return orderedQty > 0
            ? { ...prod, stock: Math.max(0, prod.stock - orderedQty) }
            : prod;
        }),
      );

      setOrders((prev) => [newOrder, ...prev]);
      setCartItems([]);
      showToast(`Order ${newOrder.orderNumber} placed (COD)!`);
      return newOrder;
    },
    [apiConnected, cartItems, showToast, token],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (targetOrder && targetOrder.status !== status) {
        if (status === 'Cancelled' && targetOrder.status !== 'Cancelled') {
          // Reverse (restore) product quantities
          setProducts((prev) =>
            prev.map((prod) => {
              const qty = targetOrder.items
                .filter((i) => i.productId === prod.id)
                .reduce((s, i) => s + i.quantity, 0);
              return qty > 0 ? { ...prod, stock: prod.stock + qty } : prod;
            }),
          );
        } else if (targetOrder.status === 'Cancelled' && status !== 'Cancelled') {
          // Re-deduct if moved out of Cancelled
          setProducts((prev) =>
            prev.map((prod) => {
              const qty = targetOrder.items
                .filter((i) => i.productId === prod.id)
                .reduce((s, i) => s + i.quantity, 0);
              return qty > 0 ? { ...prod, stock: Math.max(0, prod.stock - qty) } : prod;
            }),
          );
        }
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                paymentStatus: status === 'Delivered' ? 'Paid' : o.paymentStatus,
              }
            : o,
        ),
      );
      if (token && apiConnected) {
        await api.updateOrderStatus(token, orderId, status).catch(() => {});
      }
      showToast(
        status === 'Cancelled'
          ? 'Order Cancelled · Stock quantity reversed'
          : `Order marked ${status}`,
      );
    },
    [apiConnected, orders, showToast, token],
  );

  // Contact messages
  const submitContactMessage = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
    }) => {
      if (apiConnected) {
        try {
          const res = await api.submitContact(payload);
          setContactMessages((prev) => [res.message, ...prev]);
          showToast('Message sent! Our team will respond shortly.');
          return;
        } catch {
          // fallback below
        }
      }
      const newMsg: ContactMessage = {
        id: `msg-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString().slice(0, 10),
        status: 'New',
      };
      setContactMessages((prev) => [newMsg, ...prev]);
      showToast('Message sent! Our team will respond shortly.');
    },
    [apiConnected, showToast],
  );

  const markMessageReviewed = useCallback((id: string) => {
    setContactMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'Reviewed' } : m)),
    );
    if (token && apiConnected) {
      api.markAdminMessageReviewed(token, id).catch(() => {});
    }
  }, [apiConnected, token]);

  const value = useMemo<StoreContextValue>(
    () => ({
      apiConnected,
      user,
      token,
      isAdmin,
      login,
      register,
      logout,
      updateProfile,
      addAddress,
      removeAddress,
      products,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      adjustStock,
      stockLogs,
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      currency,
      setCurrency,
      formatPrice,
      adminTheme,
      setAdminTheme,
      cartItems,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      wishlistCount,
      wishlistProducts,
      isWishlisted,
      toggleWishlist,
      clearWishlist,
      orders,
      myOrders,
      placeCodOrder,
      updateOrderStatus,
      users,
      contactMessages,
      submitContactMessage,
      markMessageReviewed,
      showToast,
    }),
    [
      apiConnected,
      user,
      token,
      isAdmin,
      login,
      register,
      logout,
      updateProfile,
      addAddress,
      removeAddress,
      products,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      adjustStock,
      stockLogs,
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      currency,
      setCurrency,
      formatPrice,
      adminTheme,
      setAdminTheme,
      cartItems,
      cartCount,
      cartSubtotal,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      wishlistCount,
      wishlistProducts,
      isWishlisted,
      toggleWishlist,
      clearWishlist,
      orders,
      myOrders,
      placeCodOrder,
      updateOrderStatus,
      users,
      contactMessages,
      submitContactMessage,
      markMessageReviewed,
      showToast,
    ],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}

      {toastMessage && (
        <View
          pointerEvents="none"
          style={[styles.toast, { bottom: Math.max(22, insets.bottom + 14) }]}>
          <CheckCircleIcon size={16} bgColor="#E8CA8C" checkColor="#5F081B" />
          <ThemedText style={styles.toastText}>{toastMessage}</ThemedText>
        </View>
      )}

      <CartModal
        visible={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
      />
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside <StoreProvider>');
  }
  return ctx;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3A0813',
    borderWidth: 1,
    borderColor: 'rgba(232, 202, 140, 0.55)',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 9999,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
});
