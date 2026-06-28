import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useUIStore } from '../../stores/useUIStore';
import { cn } from '../../utils/helpers';
import { AIAssistant } from '../ai/AIAssistant';

export const AppShell = () => {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const focusMode = useUIStore((s) => s.focusMode);

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      {!focusMode && <Sidebar />}
      <div className={cn('transition-all duration-200', sidebarOpen && !focusMode ? 'lg:ml-64' : '')}>
        {!focusMode && <Navbar />}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
      <AIAssistant />
    </div>
  );
};
