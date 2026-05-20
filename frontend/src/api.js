import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (email, password, name, role) =>
    api.post('/auth/register', { email, password, name, role }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  getCurrentUser: () =>
    api.get('/auth/me'),
};

export const menuAPI = {
  getAll: () => api.get('/menu'),
  getById: (id) => api.get(`/menu/${id}`),
  create: (data) => api.post('/menu', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`),
};

export const orderAPI = {
  create: (items, bonusesUsed) =>
    api.post('/orders', { items, bonusesUsed }),
  getCustomerHistory: () =>
    api.get('/orders/customer/history'),
  getSellerAll: () =>
    api.get('/orders/seller/all'),
  updateStatus: (orderId, status) =>
    api.put(`/orders/${orderId}/status`, { status }),
  getById: (id) => api.get(`/orders/${id}`),
};

export const bonusesAPI = {
  getBalance: () => api.get('/bonuses/balance'),
  getHistory: () => api.get('/bonuses/history'),
  add: (userId, amount, reason) =>
    api.post('/bonuses/add', { userId, amount, reason }),
};

export default api;
