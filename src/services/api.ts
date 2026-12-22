import { Platform } from 'react-native';

import {
  AddressItem,
  CartItem,
  ContactMessage,
  OrderItemRecord,
  OrderStatus,
  ProductItem,
  UserProfile,
} from '@/data/home-data';

export type CategoryApiItem = {
  id: string;
  name: string;
  image: string;
  price: number;
};

const DEFAULT_BASE_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

export const API_BASE_URL =
  (process.env.EXPO_PUBLIC_API_URL as string | undefined) || DEFAULT_BASE_URL;

export function getApiOrigin(): string {
  return API_BASE_URL.replace(/\/api\/?$/, '');
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new ApiError(
        (data as { message?: string }).message || `Request failed (${response.status})`,
        response.status,
      );
    }
    return data as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: { name: string; email: string; phone: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: (token: string) => request<{ user: UserProfile }>('/auth/me', {}, token),

  updateProfile: (token: string, payload: { name: string; phone: string }) =>
    request<{ user: UserProfile }>(
      '/auth/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  addAddress: (token: string, address: Omit<AddressItem, 'id'>) =>
    request<{ user: UserProfile }>(
      '/auth/addresses',
      { method: 'POST', body: JSON.stringify(address) },
      token,
    ),

  removeAddress: (token: string, addressId: string) =>
    request<{ user: UserProfile }>(
      `/auth/addresses/${addressId}`,
      { method: 'DELETE' },
      token,
    ),

  // Products
  getProducts: (params?: { category?: string; q?: string; sort?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.q) qs.set('q', params.q);
    if (params?.sort) qs.set('sort', params.sort);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ products: ProductItem[] }>(`/products${suffix}`);
  },

  createProduct: (token: string, product: Omit<ProductItem, 'id'>) =>
    request<{ product: ProductItem }>(
      '/products',
      { method: 'POST', body: JSON.stringify(product) },
      token,
    ),

  updateProduct: (token: string, id: string, patch: Partial<ProductItem>) =>
    request<{ product: ProductItem }>(
      `/products/${id}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      token,
    ),

  deleteProduct: (token: string, id: string) =>
    request<{ ok: boolean }>(`/products/${id}`, { method: 'DELETE' }, token),

  // Categories
  getCategories: () =>
    request<{ categories: CategoryApiItem[] }>('/categories'),

  createCategory: (
    token: string,
    category: Omit<CategoryApiItem, 'id'>,
  ) =>
    request<{ category: CategoryApiItem }>(
      '/categories',
      { method: 'POST', body: JSON.stringify(category) },
      token,
    ),

  updateCategory: (
    token: string,
    id: string,
    patch: Partial<CategoryApiItem>,
  ) =>
    request<{ category: CategoryApiItem }>(
      `/categories/${id}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      token,
    ),

  deleteCategory: (token: string, id: string) =>
    request<{ ok: boolean }>(`/categories/${id}`, { method: 'DELETE' }, token),

  // Orders
  createOrder: (
    token: string | null,
    payload: {
      customerName: string;
      customerEmail: string;
      shippingAddress: AddressItem;
      items: CartItem[];
      paymentMethod: 'COD';
      couponCode?: string;
    },
  ) =>
    request<{ order: OrderItemRecord }>(
      '/orders',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  getMyOrders: (token: string) => request<{ orders: OrderItemRecord[] }>('/orders/my', {}, token),

  getAllOrders: (token: string) => request<{ orders: OrderItemRecord[] }>('/orders', {}, token),

  updateOrderStatus: (token: string, id: string, status: OrderStatus) =>
    request<{ order: OrderItemRecord }>(
      `/orders/${id}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token,
    ),

  // Contact
  submitContact: (payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) =>
    request<{ message: ContactMessage }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin
  getAdminUsers: (token: string) => request<{ users: UserProfile[] }>('/admin/users', {}, token),

  getAdminMessages: (token: string) =>
    request<{ messages: ContactMessage[] }>('/admin/messages', {}, token),

  markAdminMessageReviewed: (token: string, id: string) =>
    request<{ message: ContactMessage }>(
      `/admin/messages/${id}/review`,
      { method: 'PATCH' },
      token,
    ),

  // Upload product image to backend temp folder (Cloudflare R2 ready)
  uploadProductImage: async (token: string, file: { uri: string; name: string; type: string }) => {
    const formData = new FormData();
    formData.append('image', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);

    const response = await fetch(`${API_BASE_URL}/upload/product-image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new ApiError(data?.message || 'Upload failed', response.status);
    }
    return data as { url: string; path: string };
  },
};
