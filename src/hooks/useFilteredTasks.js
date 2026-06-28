import { useMemo } from 'react';

export const useFilteredTasks = (tasks, filters = {}) => {
  return useMemo(() => {
    let result = [...tasks];

    if (filters.status) {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.priority) {
      result = result.filter((t) => t.priority === filters.priority);
    }
    if (filters.assigneeId) {
      result = result.filter((t) => t.assigneeId === filters.assigneeId);
    }
    if (filters.labelIds?.length) {
      result = result.filter((t) => t.labelIds.some((l) => filters.labelIds.includes(l)));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
      );
    }
    if (filters.dueBefore) {
      result = result.filter((t) => t.dueDate && new Date(t.dueDate) <= new Date(filters.dueBefore));
    }
    if (filters.dueAfter) {
      result = result.filter((t) => t.dueDate && new Date(t.dueDate) >= new Date(filters.dueAfter));
    }

    return result;
  }, [tasks, filters.status, filters.priority, filters.assigneeId, filters.labelIds, filters.search, filters.dueBefore, filters.dueAfter]);
};
