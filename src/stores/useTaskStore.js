import { create } from 'zustand';
import { createPersistedStore } from './middleware/persist';
import { generateId } from '../utils/idGenerator';
import { useActivityStore } from './useActivityStore';
import { ACTIVITY_TYPES, TASK_STATUS } from '../utils/constants';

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
        userId: data.userId || '',
      });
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
          useActivityStore.getState().logActivity({
            type: ACTIVITY_TYPES.TASK_MOVED,
            entityId: id,
            entityName: oldTask.title,
            projectId: oldTask.projectId,
            metadata: { from: oldTask.status, to: updates.status },
          });
        }
        if (isNowDone) {
          useActivityStore.getState().logActivity({
            type: ACTIVITY_TYPES.TASK_COMPLETED,
            entityId: id,
            entityName: oldTask.title,
            projectId: oldTask.projectId,
          });
        }
        useActivityStore.getState().logActivity({
          type: ACTIVITY_TYPES.TASK_UPDATED,
          entityId: id,
          entityName: oldTask.title,
          projectId: oldTask.projectId,
        });
      }
    },

    deleteTask: (id) => {
      const task = get().tasks.find((t) => t.id === id);
      set((s) => ({
        tasks: s.tasks.filter((t) => t.id !== id),
        lastDeleted: task ? { ...task, deletedAt: Date.now() } : null,
      }));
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

