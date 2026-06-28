import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { generateId } from '@/shared/utils/idGenerator';

const persisted = createPersistedStore('taskflow-team');

export const useTeamStore = create(
  persisted((set) => ({
    members: [],

    addMember: (data) => {
      const member = {
        id: generateId(),
        userId: data.userId || generateId(),
        name: data.name,
        email: data.email,
        role: data.role || 'member',
        avatar: data.avatar || null,
        joinedAt: new Date().toISOString(),
      };
      set((s) => ({ members: [...s.members, member] }));
      return member;
    },

    removeMember: (id) => set((s) => ({ members: s.members.filter((m) => m.id !== id) })),

    updateRole: (id, role) =>
      set((s) => ({
        members: s.members.map((m) => (m.id === id ? { ...m, role } : m)),
      })),
  }))
);
