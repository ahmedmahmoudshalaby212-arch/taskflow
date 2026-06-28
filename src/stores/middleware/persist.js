// Ensure seed data is available before stores initialize
import '../../services/seed';
import { persist, createJSONStorage } from 'zustand/middleware';

export const createPersistedStore = (name, partialize) => (storeInit) =>
  persist(storeInit, {
    name,
    storage: createJSONStorage(() => localStorage),
    version: 1,
    ...(partialize ? { partialize } : {}),
  });
