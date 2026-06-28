import { lazy } from 'react';

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  PROJECTS: '/projects',
  PROJECT_DETAIL: '/projects/:id',
  CALENDAR: '/calendar',
  ANALYTICS: '/analytics',
  TEAM: '/team',
  ACTIVITY: '/activity',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
};

export const publicRoutes = [
  {
    path: ROUTES.LOGIN,
    component: lazy(() => import('@/features/auth/pages/LoginPage')),
  },
  {
    path: ROUTES.REGISTER,
    component: lazy(() => import('@/features/auth/pages/RegisterPage')),
  },
];

export const protectedRoutes = [
  {
    path: ROUTES.DASHBOARD,
    component: lazy(() => import('@/features/dashboard/pages/DashboardPage')),
  },
  {
    path: ROUTES.PROJECTS,
    component: lazy(() => import('@/features/projects/pages/ProjectsPage')),
  },
  {
    path: ROUTES.PROJECT_DETAIL,
    component: lazy(() => import('@/features/projects/pages/ProjectDetailPage')),
  },
  {
    path: ROUTES.CALENDAR,
    component: lazy(() => import('@/features/calendar/pages/CalendarPage')),
  },
  {
    path: ROUTES.ANALYTICS,
    component: lazy(() => import('@/features/analytics/pages/AnalyticsPage')),
  },
  {
    path: ROUTES.TEAM,
    component: lazy(() => import('@/features/team/pages/TeamPage')),
  },
  {
    path: ROUTES.ACTIVITY,
    component: lazy(() => import('@/features/activity/pages/ActivityPage')),
  },
  {
    path: ROUTES.NOTIFICATIONS,
    component: lazy(() => import('@/features/notifications/pages/NotificationCenter')),
  },
  {
    path: ROUTES.SETTINGS,
    component: lazy(() => import('@/features/settings/pages/SettingsPage')),
  },
];
