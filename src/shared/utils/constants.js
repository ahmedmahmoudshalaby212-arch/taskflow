export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'inProgress',
  REVIEW: 'review',
  DONE: 'done',
};

export const TASK_STATUS_LABELS = {
  [TASK_STATUS.TODO]: 'To Do',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.REVIEW]: 'Review',
  [TASK_STATUS.DONE]: 'Done',
};

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const TASK_PRIORITY_LABELS = {
  [TASK_PRIORITY.LOW]: 'Low',
  [TASK_PRIORITY.MEDIUM]: 'Medium',
  [TASK_PRIORITY.HIGH]: 'High',
  [TASK_PRIORITY.URGENT]: 'Urgent',
};

export const PRIORITY_COLORS = {
  [TASK_PRIORITY.LOW]: 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400',
  [TASK_PRIORITY.MEDIUM]: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  [TASK_PRIORITY.HIGH]: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  [TASK_PRIORITY.URGENT]: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const PRIORITY_DOT_COLORS = {
  [TASK_PRIORITY.LOW]: 'bg-surface-400',
  [TASK_PRIORITY.MEDIUM]: 'bg-blue-500',
  [TASK_PRIORITY.HIGH]: 'bg-orange-500',
  [TASK_PRIORITY.URGENT]: 'bg-red-500',
};

export const COLUMNS = [
  { id: TASK_STATUS.TODO, label: 'To Do', color: 'bg-surface-500' },
  { id: TASK_STATUS.IN_PROGRESS, label: 'In Progress', color: 'bg-blue-500' },
  { id: TASK_STATUS.REVIEW, label: 'Review', color: 'bg-yellow-500' },
  { id: TASK_STATUS.DONE, label: 'Done', color: 'bg-green-500' },
];

export const PROJECT_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#06b6d4', '#6366f1', '#ef4444',
  '#14b8a6', '#f97316',
];

export const ACTIVITY_TYPES = {
  PROJECT_CREATED: 'PROJECT_CREATED',
  PROJECT_UPDATED: 'PROJECT_UPDATED',
  PROJECT_DELETED: 'PROJECT_DELETED',
  TASK_CREATED: 'TASK_CREATED',
  TASK_UPDATED: 'TASK_UPDATED',
  TASK_MOVED: 'TASK_MOVED',
  TASK_COMPLETED: 'TASK_COMPLETED',
};

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  MEMBER: 'member',
  VIEWER: 'viewer',
};

export const KEYBOARD_SHORTCUTS = {
  COMMAND_PALETTE: { key: 'k', ctrl: true, label: 'Command Palette' },
  NEW_TASK: { key: 'n', ctrl: true, label: 'New Task' },
  TOGGLE_SIDEBAR: { key: 'b', ctrl: true, label: 'Toggle Sidebar' },
  FOCUS_MODE: { key: 'f', ctrl: true, shift: true, label: 'Focus Mode' },
};
