import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { generateId } from '@/shared/utils/idGenerator';
import { useActivityStore } from '@/features/activity/store/useActivityStore';
import { useNotificationStore } from '@/features/notifications/store/useNotificationStore';
import { ACTIVITY_TYPES } from '@/shared/config/constants';
import toast from 'react-hot-toast';

const persisted = createPersistedStore('taskflow-projects');

export const useProjectStore = create(
  persisted((set, get) => ({
    projects: [],
    archivedProjects: [],
    favoriteIds: [],
    lastDeleted: null,

    createProject: (data) => {
      const project = {
        id: generateId(),
        name: data.name,
        description: data.description || '',
        color: data.color || '#3b82f6',
        status: 'active',
        isFavorite: false,
        createdBy: data.createdBy || '',
        memberIds: data.memberIds || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deadline: data.deadline || null,
      };
      set((s) => ({ projects: [...s.projects, project] }));
      useActivityStore.getState().logActivity({
        type: ACTIVITY_TYPES.PROJECT_CREATED,
        entityId: project.id,
        entityName: project.name,
        projectId: project.id,
        projectName: project.name,
        userId: project.createdBy,
        description: `Created project "${project.name}"`,
      });
      useNotificationStore.getState().addNotification({
        type: 'activity',
        title: 'Project created',
        message: `"${project.name}" has been created`,
        entityId: project.id,
        entityType: 'project',
        projectId: project.id,
      });
      toast.success(`Project "${project.name}" created`);
      return project;
    },

    updateProject: (id, updates) => {
      set((s) => ({
        projects: s.projects.map((p) =>
          p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        ),
      }));
      const project = get().projects.find((p) => p.id === id);
      if (project) {
        useActivityStore.getState().logActivity({
          type: ACTIVITY_TYPES.PROJECT_UPDATED,
          entityId: id,
          entityName: project.name,
          projectId: id,
          projectName: project.name,
          userId: project.createdBy,
          description: `Updated project "${project.name}"`,
        });
        useNotificationStore.getState().addNotification({
          type: 'activity',
          title: 'Project updated',
          message: `"${project.name}" has been updated`,
          entityId: id,
          entityType: 'project',
          projectId: id,
        });
        toast.success(`Project "${project.name}" updated`);
      }
    },

    deleteProject: (id) => {
      const project = get().projects.find((p) => p.id === id);
      set((s) => ({
        projects: s.projects.filter((p) => p.id !== id),
        favoriteIds: s.favoriteIds.filter((fid) => fid !== id),
        lastDeleted: project ? { ...project, deletedAt: Date.now() } : null,
      }));
      if (project) {
        useActivityStore.getState().logActivity({
          type: ACTIVITY_TYPES.PROJECT_DELETED,
          entityId: id,
          entityName: project.name,
          projectId: id,
          projectName: project.name,
          userId: project.createdBy,
          description: `Deleted project "${project.name}"`,
        });
        useNotificationStore.getState().addNotification({
          type: 'activity',
          title: 'Project deleted',
          message: `"${project.name}" has been deleted`,
          entityId: id,
          entityType: 'project',
          projectId: id,
        });
        toast(`Project "${project.name}" deleted`, { icon: '🗑️' });
      }
    },

    undoDelete: () => {
      const { lastDeleted } = get();
      if (lastDeleted && Date.now() - lastDeleted.deletedAt < 5000) {
        const { deletedAt, ...project } = lastDeleted;
        set((s) => ({ projects: [...s.projects, project], lastDeleted: null }));
        return true;
      }
      return false;
    },

    archiveProject: (id) =>
      set((s) => {
        const project = s.projects.find((p) => p.id === id);
        if (!project) return s;
        return {
          projects: s.projects.filter((p) => p.id !== id),
          archivedProjects: [...s.archivedProjects, { ...project, status: 'archived' }],
        };
      }),

    unarchiveProject: (id) =>
      set((s) => {
        const project = s.archivedProjects.find((p) => p.id === id);
        if (!project) return s;
        return {
          archivedProjects: s.archivedProjects.filter((p) => p.id !== id),
          projects: [...s.projects, { ...project, status: 'active' }],
        };
      }),

    toggleFavorite: (id) =>
      set((s) => ({
        favoriteIds: s.favoriteIds.includes(id)
          ? s.favoriteIds.filter((fid) => fid !== id)
          : [...s.favoriteIds, id],
      })),

    getProjectById: (id) => get().projects.find((p) => p.id === id),
  }))
);

