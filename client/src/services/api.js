import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
});

// Request interceptor to add token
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// API Methods
export const authAPI = {
  login: (password) => api.post('/auth/login', { password }),
  logout: () => api.post('/auth/logout'),
  verify: () => api.get('/auth/verify'),
};

export const politicianAPI = {
  getAll: (params) => api.get('/politicians', { params }),
  getOne: (id) => api.get(`/politicians/${id}`),
  create: (data) => api.post('/politicians', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => api.put(`/politicians/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/politicians/${id}`),
  bulkSelect: (data) => api.post('/politicians/bulk/select', data),
};

export const campaignAPI = {
  getAll: (params) => api.get('/campaigns', { params }),
  getOne: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  addPoliticians: (id, data) => api.post(`/campaigns/${id}/politicians`, data),
  generateImages: (id) => api.post(`/campaigns/${id}/generate-images`),
  sendWhatsApp: (id) => api.post(`/campaigns/${id}/send-whatsapp`),
  download: (id) => api.get(`/campaigns/${id}/download`, { responseType: 'blob' }),
  cancel: (id) => api.delete(`/campaigns/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getActivity: () => api.get('/dashboard/activity'),
};

export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getOne: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
};

export const templateAPI = {
  getAll: (params) => api.get('/templates', { params }),
  getOne: (id) => api.get(`/templates/${id}`),
  create: (data) => api.post('/templates', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/templates/${id}`),
};

export const reportAPI = {
  getCampaigns: (params) => api.get('/reports/campaigns', { params }),
  getPoliticians: () => api.get('/reports/politicians'),
  exportCampaigns: () => api.get('/reports/export/campaigns'),
};

export default api;