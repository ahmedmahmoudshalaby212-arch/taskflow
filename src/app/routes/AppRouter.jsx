import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from '@/app/routes/guards/ProtectedRoute';
import { MainLayout } from '@/shared/components/layout/MainLayout';
import { PageSkeleton } from '@/shared/components/ui/Spinner';
import { protectedRoutes, publicRoutes } from '@/app/routes/routeConfig';

const NotFoundPage = lazy(() => import('@/shared/pages/NotFoundPage'));

const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
);

export const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {publicRoutes.map(({ path, component: Page }) => (
        <Route
          key={path}
          path={path}
          element={
            <SuspenseWrapper>
              <PublicRoute>
                <Page />
              </PublicRoute>
            </SuspenseWrapper>
          }
        />
      ))}

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {protectedRoutes.map(({ path, component: Page }) => (
          <Route
            key={path}
            path={path}
            element={
              <SuspenseWrapper>
                <Page />
              </SuspenseWrapper>
            }
          />
        ))}
      </Route>

      <Route
        path="*"
        element={
          <SuspenseWrapper>
            <NotFoundPage />
          </SuspenseWrapper>
        }
      />
    </Routes>
  </BrowserRouter>
);
