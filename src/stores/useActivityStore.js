import { create } from 'zustand';
import { createPersistedStore } from './middleware/persist';
import { generateId } from '../utils/idGenerator';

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
        userId: data.userId || '',
        metadata: data.metadata || {},
        createdAt: new Date().toISOString(),
      };
      set((s) => ({ activities: [activity, ...s.activities].slice(0, 500) }));
    },

    getRecentActivities: (limit = 20) => get().activities.slice(0, limit),
    getActivitiesByProject: (projectId) => get().activities.filter((a) => a.projectId === projectId),
    clearActivities: () => set({ activities: [] }),
  }))
);
