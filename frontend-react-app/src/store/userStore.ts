// src/store/userStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
}

interface UserStore {
  user: UserProfile | null;
  token: string | null;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoggedIn: () => boolean;
}

// Simulated auth — replace with real API calls when backend is ready
export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      signUp: async (name, email, _password) => {
        // Simulate API delay
        await new Promise((r) => setTimeout(r, 800));
        const user: UserProfile = {
          id: crypto.randomUUID(),
          name,
          email,
          createdAt: new Date().toISOString(),
        };
        const token = `mock-token-${user.id}`;
        set({ user, token });
      },

      login: async (email, _password) => {
        await new Promise((r) => setTimeout(r, 800));
        const user: UserProfile = {
          id: crypto.randomUUID(),
          name: email.split('@')[0],
          email,
          createdAt: new Date().toISOString(),
        };
        const token = `mock-token-${user.id}`;
        set({ user, token });
      },

      logout: () => set({ user: null, token: null }),

      isLoggedIn: () => !!get().token,
    }),
    { name: 'satish-re-user', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);
