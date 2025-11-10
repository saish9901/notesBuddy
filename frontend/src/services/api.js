/**
 * API Service
 * Axios instance with interceptors for API requests
 */

import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach JWT token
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

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || 'An error occurred';
    
    // Handle specific status codes
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      if (window.location.pathname !== '/login') {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    } else if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action');
    } else if (error.response?.status === 404) {
      toast.error('Resource not found');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  deleteAccount: (data) => api.delete('/auth/account', { data }),
};

// Notes API calls
export const notesAPI = {
  upload: (formData) => api.post('/notes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll: (page = 1, limit = 20) => api.get(`/notes/all?page=${page}&limit=${limit}`),
  search: (filters, page = 1, limit = 20) => {
    const params = new URLSearchParams();
    if (filters.q) params.append('q', filters.q);
    if (filters.userName) params.append('userName', filters.userName);
    if (filters.subject) params.append('subject', filters.subject);
    if (filters.semester) params.append('semester', filters.semester);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    params.append('page', page);
    params.append('limit', limit);
    return api.get(`/notes/search?${params.toString()}`);
  },
  getById: (id) => api.get(`/notes/${id}`),
  download: (id) => {
    const token = localStorage.getItem('token');
    return axios({
      url: `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/notes/download/${id}`,
      method: 'GET',
      responseType: 'blob',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },
  delete: (id) => api.delete(`/notes/delete/${id}`),
  getMyNotes: (page = 1, limit = 20) => api.get(`/notes/my/notes?page=${page}&limit=${limit}`),
  likeNote: (id) => api.post(`/notes/like/${id}`),
  unlikeNote: (id) => api.delete(`/notes/unlike/${id}`),
  getLikedNotes: () => api.get('/notes/my/liked'),
  togglePrivacy: (id) => api.patch(`/notes/toggle-privacy/${id}`),
  updateNote: (id, data) => api.patch(`/notes/update/${id}`, data),
};

export default api;
