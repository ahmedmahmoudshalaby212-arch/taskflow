import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { generateId } from '@/shared/utils/idGenerator';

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
        projectId: data.projectId || '',
        createdAt: new Date().toISOString(),
      };
      set((s) => ({
        notifications: [notification, ...s.notifications].slice(0, 200),
      }));
      return notification;
    },

    markRead: (id) =>
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      })),

    markAllRead: () =>
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      })),

    dismiss: (id) =>
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== id),
      })),

    dismissAll: () =>
      set({ notifications: [] }),

    getUnreadCount: () => get().notifications.filter((n) => !n.read).length,

    getUnread: () => get().notifications.filter((n) => !n.read),

    setNotifications: (notifications) => set({ notifications }),

    checkOverdueTasks: (tasks) => {
      const now = new Date();
      const existing = get().notifications;

      tasks.forEach((task) => {
        if (task.dueDate && task.status !== 'done') {
          const due = new Date(task.dueDate);
          const diffHours = (due - now) / (1000 * 60 * 60);

          // Overdue: past due date
          if (diffHours < 0 && diffHours > -24) {
            const alreadyNotified = existing.some(
              (n) => n.entityId === task.id && n.type === 'overdue'
            );
            if (!alreadyNotified) {
              get().addNotification({
                type: 'overdue',
                title: 'Task overdue',
                message: `"${task.title}" is past its due date`,
                entityId: task.id,
                entityType: 'task',
                projectId: task.projectId,
              });
            }
          }

          // Due in 24 hours
          if (diffHours > 0 && diffHours <= 24) {
            const alreadyNotified = existing.some(
              (n) => n.entityId === task.id && n.type === 'deadline'
            );
            if (!alreadyNotified) {
              get().addNotification({
                type: 'deadline',
                title: 'Deadline approaching',
                message: `"${task.title}" is due in ${Math.round(diffHours)} hour${diffHours >= 2 ? 's' : ''}`,
                entityId: task.id,
                entityType: 'task',
                projectId: task.projectId,
              });
            }
          }

          // Due in 7 days
          if (diffHours > 24 && diffHours <= 168) {
            const alreadyNotified = existing.some(
              (n) => n.entityId === task.id && n.type === 'upcoming'
            );
            if (!alreadyNotified) {
              get().addNotification({
                type: 'upcoming',
                title: 'Upcoming deadline',
                message: `"${task.title}" is due in ${Math.round(diffHours / 24)} days`,
                entityId: task.id,
                entityType: 'task',
                projectId: task.projectId,
              });
            }
          }
        }
      });
    },
  }))
);