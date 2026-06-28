import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './ProtectedRoute';
import { AppShell } from '../components/layout/AppShell';
import { PageSkeleton } from '../components/ui/Spinner';

const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const ProjectsPage = lazy(() => import('../pages/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('../pages/ProjectDetailPage'));
const CalendarPage = lazy(() => import('../pages/CalendarPage'));
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'));
const TeamPage = lazy(() => import('../pages/TeamPage'));
const ActivityPage = lazy(() => import('../pages/ActivityPage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
);

export const AppRoutes = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<SuspenseWrapper><PublicRoute><LoginPage /></PublicRoute></SuspenseWrapper>} />
      <Route path="/register" element={<SuspenseWrapper><PublicRoute><RegisterPage /></PublicRoute></SuspenseWrapper>} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/" element={<SuspenseWrapper><DashboardPage /></SuspenseWrapper>} />
        <Route path="/projects" element={<SuspenseWrapper><ProjectsPage /></SuspenseWrapper>} />
        <Route path="/projects/:id" element={<SuspenseWrapper><ProjectDetailPage /></SuspenseWrapper>} />
        <Route path="/calendar" element={<SuspenseWrapper><CalendarPage /></SuspenseWrapper>} />
        <Route path="/analytics" element={<SuspenseWrapper><AnalyticsPage /></SuspenseWrapper>} />
        <Route path="/team" element={<SuspenseWrapper><TeamPage /></SuspenseWrapper>} />
        <Route path="/activity" element={<SuspenseWrapper><ActivityPage /></SuspenseWrapper>} />
        <Route path="/settings" element={<SuspenseWrapper><SettingsPage /></SuspenseWrapper>} />
      </Route>
      <Route path="*" element={<SuspenseWrapper><NotFoundPage /></SuspenseWrapper>} />
    </Routes>
  </BrowserRouter>
);
