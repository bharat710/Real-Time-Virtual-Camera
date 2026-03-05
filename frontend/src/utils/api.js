const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const errorMsg = (data && data.message) || response.statusText || 'An error occurred';
    throw new Error(errorMsg);
  }
  return data;
};

export const api = {
  // Auth endpoints
  login: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  register: async (email, password, role) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    });
    return handleResponse(res);
  },

  // Product Catalog endpoints
  getProducts: async (searchQuery = '') => {
    const url = searchQuery
      ? `${API_BASE_URL}/api/products?search=${encodeURIComponent(searchQuery)}`
      : `${API_BASE_URL}/api/products`;
    const res = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  getProductById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  addProductReview: async (id, reviewData) => {
    const res = await fetch(`${API_BASE_URL}/api/products/${id}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reviewData),
    });
    return handleResponse(res);
  },

  // Admin Catalog Management endpoints
  createProduct: async (productData) => {
    const res = await fetch(`${API_BASE_URL}/api/admin/products`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(productData),
    });
    return handleResponse(res);
  },

  updateProduct: async (id, productData) => {
    const res = await fetch(`${API_BASE_URL}/api/admin/products/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(productData),
    });
    return handleResponse(res);
  },

  updateProductExtended: async (id, extendedData) => {
    const res = await fetch(`${API_BASE_URL}/api/admin/products/${id}/extended`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(extendedData),
    });
    return handleResponse(res);
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_BASE_URL}/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (res.status === 204) return { success: true };
    return handleResponse(res);
  },

  // Redis-based Cart endpoints
  getBackendCart: async () => {
    const res = await fetch(`${API_BASE_URL}/api/cart`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  updateBackendCart: async (cartData) => {
    const res = await fetch(`${API_BASE_URL}/api/cart`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(cartData),
    });
    return handleResponse(res);
  },

  clearBackendCart: async () => {
    const res = await fetch(`${API_BASE_URL}/api/cart`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Order & Checkout endpoints
  checkout: async (checkoutData) => {
    const res = await fetch(`${API_BASE_URL}/api/orders/checkout`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(checkoutData),
    });
    return handleResponse(res);
  },

  getMyOrders: async () => {
    const res = await fetch(`${API_BASE_URL}/api/orders/my-orders`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Admin Order Management endpoints
  getAdminOrders: async () => {
    const res = await fetch(`${API_BASE_URL}/api/admin/orders`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  updateOrderStatus: async (orderId, status) => {
    const res = await fetch(`${API_BASE_URL}/api/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },

  // Mock Payment charge endpoint
  chargePayment: async (paymentData) => {
    const res = await fetch(`${API_BASE_URL}/api/payments/charge`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(paymentData),
    });
    return handleResponse(res);
  }
};
