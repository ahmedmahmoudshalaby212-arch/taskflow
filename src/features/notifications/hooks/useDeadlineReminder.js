import { useEffect, useRef } from 'react';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useNotificationStore } from '@/features/notifications/store/useNotificationStore';

/**
 * Hook that periodically checks all tasks for upcoming/overdue deadlines
 * and generates notifications. Runs every 60 seconds when the app is active.
 */
export const useDeadlineReminder = () => {
  const tasks = useTaskStore((s) => s.tasks);
  const checkOverdueTasks = useNotificationStore((s) => s.checkOverdueTasks);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Run immediately on mount
    checkOverdueTasks(tasks);

    // Then check every 60 seconds
    intervalRef.current = setInterval(() => {
      checkOverdueTasks(tasks);
    }, 60 * 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [tasks, checkOverdueTasks]);
};