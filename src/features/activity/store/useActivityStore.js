import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { generateId } from '@/shared/utils/idGenerator';

const persisted = createPersistedStore('taskflow-activities');

export const useActivityStore = create(
  persisted((set, get) => ({
    activities: [],

    logActivity: (data) => {
      const activity = {
        id: generateId(),
        type: data.type,
        entityId: data.entityId || '',
        entityName: data.entityName || '',
        projectId: data.projectId || '',
        projectName: data.projectName || '',
        userId: data.userId || '',
        userName: data.userName || '',
        metadata: data.metadata || {},
        description: data.description || '',
        createdAt: new Date().toISOString(),
      };
      set((s) => ({ activities: [activity, ...s.activities].slice(0, 500) }));
    },

    getRecentActivities: (limit = 20) => get().activities.slice(0, limit),

    getActivitiesByProject: (projectId) =>
      get().activities.filter((a) => a.projectId === projectId),

    getActivitiesByType: (type) =>
      get().activities.filter((a) => a.type === type),

    getActivitiesByDateRange: (start, end) =>
      get().activities.filter((a) => {
        const d = new Date(a.createdAt);
        return d >= start && d <= end;
      }),

    searchActivities: (query) => {
      const q = query.toLowerCase();
      return get().activities.filter(
        (a) =>
          a.entityName?.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.projectName?.toLowerCase().includes(q) ||
          a.type?.toLowerCase().includes(q)
      );
    },

    clearActivities: () => set({ activities: [] }),
  }))
);