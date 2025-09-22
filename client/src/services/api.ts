import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' 
    ? 'https://your-backend-url.herokuapp.com/api' 
    : 'http://localhost:3001/api');

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加认证令牌
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 只有在非登录/注册请求时才清除用户状态
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

// 认证 API
export const authAPI = {
  login: (email: string, password: string) => {
    console.log('发送登录请求:', { email, password });
    return api.post('/auth/login', { email, password }).then(res => {
      console.log('登录响应:', res.data);
      return res.data;
    }).catch(error => {
      console.error('登录错误:', error.response?.data || error.message);
      throw error;
    });
  },
  
  register: (email: string, username: string, password: string) =>
    api.post('/auth/register', { email, username, password }).then(res => res.data),
  
  verify: () =>
    api.get('/auth/verify').then(res => res.data),
  
  updateProfile: (data: any) =>
    api.put('/users/profile', data).then(res => res.data),
};

// 故事 API
export const storyAPI = {
  getAll: (page = 1, limit = 10, status?: string, genre?: string) =>
    api.get('/stories', {
      params: { page, limit, status, genre }
    }).then(res => res.data),
  
  getById: (id: string) =>
    api.get(`/stories/${id}`).then(res => res.data),
  
  create: (data: {
    title: string;
    genre: string;
    description?: string;
    character?: string;
    background?: string;
  }) =>
    api.post('/stories', data).then(res => res.data),
  
  continue: (id: string, action: string) =>
    api.post(`/stories/${id}/continue`, { action }).then(res => res.data),
  
  updateSettings: (id: string, settings: any) =>
    api.put(`/stories/${id}/settings`, { settings }).then(res => res.data),
  
  delete: (id: string) =>
    api.delete(`/stories/${id}`).then(res => res.data),
  
  createBranch: (id: string, data: { name: string; content: any }) =>
    api.post(`/stories/${id}/branches`, data).then(res => res.data),
};

// 用户 API
export const userAPI = {
  getProfile: () =>
    api.get('/users/profile').then(res => res.data),
  
  updateProfile: (data: any) =>
    api.put('/users/profile', data).then(res => res.data),
  
  updateSettings: (settings: any) =>
    api.put('/users/settings', { settings }).then(res => res.data),
  
  getStats: () =>
    api.get('/users/stats').then(res => res.data),
};

export default api;
