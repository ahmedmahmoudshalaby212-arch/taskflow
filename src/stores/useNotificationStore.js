import { create } from 'zustand';
import { createPersistedStore } from './middleware/persist';
import { generateId } from '../utils/idGenerator';

const persisted = createPersistedStore('taskflow-notifications');

export const useNotificationStore = create(
  persisted((set, get) => ({
    notifications: [],

    addNotification: (data) => {
      const notification = {
        id: generateId(),
        type: data.type || 'activity',
        title: data.title,
        message: data.message,
        read: false,
        entityId: data.entityId || '',
        entityType: data.entityType || 'task',
        createdAt: new Date().toISOString(),
      };
      set((s) => ({ notifications: [notification, ...s.notifications].slice(0, 100) }));
    },

    markRead: (id) =>
      set((s) => ({
        notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      })),

    markAllRead: () =>
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      })),

    dismiss: (id) =>
      set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

    getUnreadCount: () => get().notifications.filter((n) => !n.read).length,

    checkDeadlines: (tasks) => {
      const now = new Date();
      const soon = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      tasks.forEach((task) => {
        if (task.dueDate && task.status !== 'done') {
          const due = new Date(task.dueDate);
          if (due <= soon && due >= now) {
            const alreadyNotified = get().notifications.some(
              (n) => n.entityId === task.id && n.type === 'deadline'
            );
            if (!alreadyNotified) {
              get().addNotification({
                type: 'deadline',
                title: 'Deadline approaching',
                message: `"${task.title}" is due tomorrow`,
                entityId: task.id,
                entityType: 'task',
              });
            }
          }
        }
      });
    },
  }))
);
