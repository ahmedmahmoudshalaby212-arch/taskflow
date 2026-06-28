import '@/shared/services/seed';
import { persist, createJSONStorage } from 'zustand/middleware';

export const createPersistedStore = (name, partialize) => (storeInit) =>
  persist(storeInit, {
    name,
    storage: createJSONStorage(() => localStorage),
    version: 1,
    ...(partialize ? { partialize } : {}),
  });
