import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { generateId } from '@/shared/utils/idGenerator';

const persisted = createPersistedStore('taskflow-auth');

export const useAuthStore = create(
  persisted((set) => ({
    user: null,
    isAuthenticated: false,

    login: (email, password) =>
      set((state) => {
        const users = JSON.parse(localStorage.getItem('taskflow-users') || '[]');
        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) return { user: null, isAuthenticated: false };
        return { user: { ...user, password: undefined }, isAuthenticated: true };
      }),

    register: (name, email, password) =>
      set(() => {
        const users = JSON.parse(localStorage.getItem('taskflow-users') || '[]');
        if (users.find((u) => u.email === email)) return { user: null, isAuthenticated: false };
        const user = { id: generateId(), name, email, password, avatar: null, role: 'admin', createdAt: new Date().toISOString() };
        localStorage.setItem('taskflow-users', JSON.stringify([...users, user]));
        return { user: { ...user, password: undefined }, isAuthenticated: true };
      }),

    logout: () => set({ user: null, isAuthenticated: false }),

    updateProfile: (updates) =>
      set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
      })),
  }))
);
