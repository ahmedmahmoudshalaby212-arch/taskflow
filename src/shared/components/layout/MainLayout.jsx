import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/shared/components/layout/Sidebar';
import { Navbar } from '@/shared/components/layout/Navbar';
import { useUIStore } from '@/shared/lib/store/useUIStore';
import { cn } from '@/shared/utils/helpers';

export const MainLayout = () => {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const sidebarPosition = useUIStore((s) => s.sidebarPosition);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const focusMode = useUIStore((s) => s.focusMode);

  const isLeft = sidebarPosition === 'left';
  const isCollapsed = sidebarCollapsed;
  const sidebarWidth = isCollapsed ? 'w-16' : 'w-64';
  const marginClass = sidebarOpen && !focusMode ? (isLeft ? 'lg:ml-64' : 'lg:mr-64') : '';
  const collapsedMargin = sidebarOpen && !focusMode && isCollapsed ? (isLeft ? 'lg:ml-16' : 'lg:mr-16') : '';

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      {!focusMode && <Sidebar />}

      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300',
          sidebarOpen && !focusMode && !isCollapsed && marginClass,
          sidebarOpen && !focusMode && isCollapsed && collapsedMargin
        )}
      >
        {!focusMode && <Navbar />}

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};