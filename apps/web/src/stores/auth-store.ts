import { create } from 'zustand';
import { createClient } from '@construction/auth/client';
import type { UserProfile } from '@construction/types';

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),

  setLoading: (isLoading) => set({ isLoading }),

  initialize: async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        set({ user: null, isAuthenticated: false, isLoading: false });
        return;
      }

      const response = await fetch('/api/v1/auth/me');
      if (response.ok) {
        const { data } = await response.json();
        set({ user: data, isAuthenticated: true, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  refreshUser: async () => {
    try {
      const response = await fetch('/api/v1/auth/me');
      if (response.ok) {
        const { data } = await response.json();
        set({ user: data, isAuthenticated: true });
      }
    } catch {
      // ignore refresh errors
    }
  },

  logout: async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // ignore logout errors
    }
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
