import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { generateId } from '@/shared/utils/idGenerator';
import { useActivityStore } from '@/features/activity/store/useActivityStore';
import { useNotificationStore } from '@/features/notifications/store/useNotificationStore';
import { ACTIVITY_TYPES, TASK_STATUS } from '@/shared/config/constants';
import toast from 'react-hot-toast';

const persisted = createPersistedStore('taskflow-tasks');

export const useTaskStore = create(
  persisted((set, get) => ({
    tasks: [],
    labels: [],
    lastDeleted: null,

    createTask: (data) => {
      const task = {
        id: generateId(),
        projectId: data.projectId,
        title: data.title,
        description: data.description || '',
        status: data.status || TASK_STATUS.TODO,
        priority: data.priority || 'medium',
        dueDate: data.dueDate || null,
        assigneeId: data.assigneeId || null,
        labelIds: data.labelIds || [],
        order: data.order ?? get().tasks.filter((t) => t.projectId === data.projectId && t.status === (data.status || TASK_STATUS.TODO)).length,
        subtasks: data.subtasks || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null,
      };
      set((s) => ({ tasks: [...s.tasks, task] }));
      useActivityStore.getState().logActivity({
        type: ACTIVITY_TYPES.TASK_CREATED,
        entityId: task.id,
        entityName: task.title,
        projectId: task.projectId,
        projectName: data.projectName || '',
        userId: data.userId || '',
        description: `Created task "${task.title}"${data.projectName ? ` in ${data.projectName}` : ''}`,
      });
      useNotificationStore.getState().addNotification({
        type: 'activity',
        title: 'Task created',
        message: `"${task.title}" has been created`,
        entityId: task.id,
        entityType: 'task',
        projectId: task.projectId,
      });
      toast.success(`Task "${task.title}" created`);
      return task;
    },

    updateTask: (id, updates) => {
      const oldTask = get().tasks.find((t) => t.id === id);
      const isNowDone = updates.status === TASK_STATUS.DONE && oldTask && oldTask.status !== TASK_STATUS.DONE;
      set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === id
            ? { ...t, ...updates, updatedAt: new Date().toISOString(), completedAt: isNowDone ? new Date().toISOString() : t.completedAt }
            : t
        ),
      }));
      if (oldTask) {
        if (updates.status && updates.status !== oldTask.status) {
          const fromLabel = oldTask.status;
          const toLabel = updates.status;
          useActivityStore.getState().logActivity({
            type: ACTIVITY_TYPES.TASK_MOVED,
            entityId: id,
            entityName: oldTask.title,
            projectId: oldTask.projectId,
            metadata: { from: fromLabel, to: toLabel },
            description: `Moved "${oldTask.title}" from ${fromLabel} to ${toLabel}`,
          });
          useNotificationStore.getState().addNotification({
            type: 'activity',
            title: 'Task moved',
            message: `"${oldTask.title}" moved to ${updates.status}`,
            entityId: id,
            entityType: 'task',
            projectId: oldTask.projectId,
          });
        }
        if (isNowDone) {
          useActivityStore.getState().logActivity({
            type: ACTIVITY_TYPES.TASK_COMPLETED,
            entityId: id,
            entityName: oldTask.title,
            projectId: oldTask.projectId,
            description: `Completed task "${oldTask.title}"`,
          });
          useNotificationStore.getState().addNotification({
            type: 'activity',
            title: 'Task completed',
            message: `"${oldTask.title}" has been completed`,
            entityId: id,
            entityType: 'task',
            projectId: oldTask.projectId,
          });
          toast.success(`"${oldTask.title}" completed!`);
        }
        useActivityStore.getState().logActivity({
          type: ACTIVITY_TYPES.TASK_UPDATED,
          entityId: id,
          entityName: oldTask.title,
          projectId: oldTask.projectId,
          description: `Updated task "${oldTask.title}"`,
        });
      }
    },

    deleteTask: (id) => {
      const task = get().tasks.find((t) => t.id === id);
      set((s) => ({
        tasks: s.tasks.filter((t) => t.id !== id),
        lastDeleted: task ? { ...task, deletedAt: Date.now() } : null,
      }));
      if (task) {
        useNotificationStore.getState().addNotification({
          type: 'activity',
          title: 'Task deleted',
          message: `"${task.title}" has been deleted`,
          entityId: id,
          entityType: 'task',
          projectId: task.projectId,
        });
        toast(`"${task.title}" deleted`, { icon: '🗑️' });
      }
    },

    undoDelete: () => {
      const { lastDeleted } = get();
      if (lastDeleted && Date.now() - lastDeleted.deletedAt < 5000) {
        const { deletedAt, ...task } = lastDeleted;
        set((s) => ({ tasks: [...s.tasks, task], lastDeleted: null }));
        return true;
      }
      return false;
    },

    moveTask: (taskId, newStatus, newOrder) => {
      set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === taskId
            ? { ...t, status: newStatus, order: newOrder, updatedAt: new Date().toISOString() }
            : t
        ),
      }));
    },

    reorderTasks: (projectId, status, orderedIds) => {
      set((s) => ({
        tasks: s.tasks.map((t) => {
          if (t.projectId !== projectId || t.status !== status) return t;
          const idx = orderedIds.indexOf(t.id);
          return idx !== -1 ? { ...t, order: idx } : t;
        }),
      }));
    },

    createLabel: (data) => {
      const label = { id: generateId(), name: data.name, color: data.color, projectId: data.projectId };
      set((s) => ({ labels: [...s.labels, label] }));
      return label;
    },

    deleteLabel: (id) => set((s) => ({
      labels: s.labels.filter((l) => l.id !== id),
      tasks: s.tasks.map((t) => ({ ...t, labelIds: t.labelIds.filter((lid) => lid !== id) })),
    })),

    getTasksByProject: (projectId) => get().tasks.filter((t) => t.projectId === projectId),
    getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),
    getLabelsByProject: (projectId) => get().labels.filter((l) => l.projectId === projectId),
  }))
);

