import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
  verifyTicket: (ticket) => api.get(`/auth/ticket/${ticket}`)
};

// Articles API
export const articlesAPI = {
  getAll: (params) => api.get('/articles', { params }),
  getBySlug: (slug) => api.get(`/articles/${slug}`),
  create: (data) => api.post('/articles', data),
  update: (id, data) => api.put(`/articles/${id}`, data),
  delete: (id) => api.delete(`/articles/${id}`),
  like: (id) => api.post(`/articles/${id}/like`)
};

// Pages API
export const pagesAPI = {
  getAll: (params) => api.get('/pages', { params }),
  getBySlug: (slug) => api.get(`/pages/${slug}`),
  create: (data) => api.post('/pages', data),
  update: (id, data) => api.put(`/pages/${id}`, data),
  delete: (id) => api.delete(`/pages/${id}`)
};

// User API
export const userAPI = {
  getProfile: (username) => api.get(`/user/profile/${username}`),
  updateProfile: (data) => api.put('/user/profile', data),
  changePassword: (data) => api.post('/user/change-password', data),
  getSettings: () => api.get('/user/settings'),
  updateSettings: (data) => api.put('/user/settings', data),
  getCurrency: () => api.get('/user/currency')
};

// Admin API
export const adminAPI = {
  // Settings
  getSettings: (category) => api.get('/admin/settings', { params: { category } }),
  updateSetting: (data) => api.put('/admin/settings', data),
  
  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  
  // Bans
  banUser: (data) => api.post('/admin/bans', data),
  unbanUser: (userId) => api.delete(`/admin/bans/${userId}`),
  getBans: (params) => api.get('/admin/bans', { params }),
  
  // Stats
  getStats: () => api.get('/admin/stats'),
  getLogs: (params) => api.get('/admin/logs', { params })
};

// Public API
export const publicAPI = {
  getStats: () => api.get('/public/stats'),
  getOnlineUsers: (limit) => api.get('/public/online', { params: { limit } }),
  getTopCredits: (limit) => api.get('/public/rankings/credits', { params: { limit } }),
  getTopDiamonds: (limit) => api.get('/public/rankings/diamonds', { params: { limit } }),
  getTopAchievements: (limit) => api.get('/public/rankings/achievements', { params: { limit } }),
  getStaff: () => api.get('/public/staff'),
  getRanks: () => api.get('/public/ranks'),
  getHotelSettings: () => api.get('/public/settings')
};

export default api;
