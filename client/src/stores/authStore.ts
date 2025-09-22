import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  bio?: string;
  settings?: any;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ loading: true, error: null });
        try {
          const response = await authAPI.login(email, password);
          set({
            user: response.user,
            token: response.token,
            loading: false,
            error: null
          });
        } catch (error: any) {
          set({
            loading: false,
            error: error.response?.data?.error || '登录失败'
          });
          throw error;
        }
      },

      register: async (email: string, username: string, password: string) => {
        set({ loading: true, error: null });
        try {
          const response = await authAPI.register(email, username, password);
          set({
            user: response.user,
            token: response.token,
            loading: false,
            error: null
          });
        } catch (error: any) {
          set({
            loading: false,
            error: error.response?.data?.error || '注册失败'
          });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          error: null
        });
      },

      checkAuth: async () => {
        const { token } = get();
        if (!token) {
          set({ loading: false });
          return;
        }

        set({ loading: true });
        try {
          const response = await authAPI.verify();
          set({
            user: response.user,
            loading: false,
            error: null
          });
        } catch (error) {
          set({
            user: null,
            token: null,
            loading: false,
            error: null
          });
        }
      },

      updateProfile: async (data: Partial<User>) => {
        set({ loading: true, error: null });
        try {
          const response = await authAPI.updateProfile(data);
          set({
            user: { ...get().user, ...response },
            loading: false,
            error: null
          });
        } catch (error: any) {
          set({
            loading: false,
            error: error.response?.data?.error || '更新资料失败'
          });
          throw error;
        }
      },

      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token
      })
    }
  )
);
