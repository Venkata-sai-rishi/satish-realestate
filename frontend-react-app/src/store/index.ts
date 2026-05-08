// src/store/index.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';
import type { SavedProperty, SearchFilters } from '@/types';
import { savedService } from '@/services/savedService';

// ─── Saved Properties Store ───────────────────────────────────────────────────
interface SavedPropertiesStore {
  saved:     SavedProperty[];
  add:       (property: SavedProperty) => void;
  remove:    (listingKey: string) => void;
  isSaved:   (listingKey: string) => boolean;
  clearAll:  () => void;
  /** Merge local favorites with server (session cookie); pushes local-only rows to API */
  hydrateFromServer: () => Promise<void>;
}

export const useSavedProperties = create<SavedPropertiesStore>()(
  persist(
    (set, get) => ({
      saved: [],
      add: (property) => {
        const row: SavedProperty = {
          ...property,
          savedAt: property.savedAt ?? new Date().toISOString(),
        };
        set((state) => ({
          saved: state.saved.some((p) => p.listingKey === row.listingKey)
            ? state.saved
            : [...state.saved, row],
        }));
        toast.success('Saved to your favorites.');
        void savedService.save(row).catch(() => {
          toast.error('Could not sync that favorite. Try again.');
          set((state) => ({
            saved: state.saved.filter((p) => p.listingKey !== row.listingKey),
          }));
        });
      },
      remove: (listingKey) => {
        const removed = get().saved.find((p) => p.listingKey === listingKey);
        set((state) => ({ saved: state.saved.filter((p) => p.listingKey !== listingKey) }));
        toast.success('Removed from saved homes.');
        void savedService.remove(listingKey).catch(() => {
          toast.error('Could not remove from saved list.');
          if (removed) {
            set((state) => ({ saved: [...state.saved, removed] }));
          }
        });
      },
      isSaved: (listingKey) =>
        get().saved.some(p => p.listingKey === listingKey),
      clearAll: () => {
        const keys = get().saved.map((p) => p.listingKey);
        set({ saved: [] });
        void Promise.all(keys.map((k) => savedService.remove(k).catch(() => {})));
      },
      hydrateFromServer: async () => {
        try {
          const local = get().saved;
          const server = await savedService.fetchAll();
          const serverKeys = new Set(server.map((s) => s.listingKey));
          await Promise.all(
            local
              .filter((p) => !serverKeys.has(p.listingKey))
              .map((p) => savedService.save(p).catch(() => {}))
          );
          const merged = await savedService.fetchAll();
          if (merged.length > 0 || local.length === 0) {
            set({ saved: merged });
          }
        } catch {
          /* offline or mock — keep persisted local */
        }
      },
    }),
    { name: 'satish-re-saved-properties' }
  )
);

// ─── Search Filters Store ─────────────────────────────────────────────────────
interface SearchStore {
  filters:     SearchFilters;
  setFilters:  (filters: Partial<SearchFilters>) => void;
  resetFilters:() => void;
}

const defaultFilters: SearchFilters = {
  city:         'Cumming',
  listingMode:  'sale',
  sortBy:       'newest',
};

export const useSearchStore = create<SearchStore>((set) => ({
  filters:      defaultFilters,
  setFilters:   (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: defaultFilters }),
}));

// ─── UI Store ─────────────────────────────────────────────────────────────────
interface UIStore {
  sidebarOpen:      boolean;
  mobileSidebarOpen: boolean;
  setSidebarOpen:   (open: boolean) => void;
  setMobileSidebar: (open: boolean) => void;
  toggleSidebar:    () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen:       true,
  mobileSidebarOpen: false,
  setSidebarOpen:    (open) => set({ sidebarOpen: open }),
  setMobileSidebar:  (open) => set({ mobileSidebarOpen: open }),
  toggleSidebar:     () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));

// ─── Admin Auth Store ─────────────────────────────────────────────────────────
interface AdminUser { id: number; name: string; email: string; role: string; }
interface AdminStore {
  admin:     AdminUser | null;
  token:     string | null;
  setAuth:   (admin: AdminUser, token: string) => void;
  clearAuth: () => void;
  isLoggedIn:() => boolean;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set, get) => ({
      admin:     null,
      token:     null,
      setAuth:   (admin, token) => {
        localStorage.setItem('admin_token', token);
        set({ admin, token });
      },
      clearAuth: () => {
        localStorage.removeItem('admin_token');
        set({ admin: null, token: null });
      },
      isLoggedIn: () => !!get().token,
    }),
    { name: 'satish-re-admin', partialize: (s) => ({ admin: s.admin, token: s.token }) }
  )
);
