import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, Calendar, BarChart3, Users, Activity, Settings, Star, X } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useUIStore } from '../../stores/useUIStore';
import { useProjectStore } from '../../stores/useProjectStore';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Logo } from '../ui/Logo';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/team', icon: Users, label: 'Team' },
  { to: '/activity', icon: Activity, label: 'Activity' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export const Sidebar = () => {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const projects = useProjectStore((s) => s.projects);
  const favoriteIds = useProjectStore((s) => s.favoriteIds);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const location = useLocation();

  const favoriteProjects = projects.filter((p) => favoriteIds.includes(p.id)).slice(0, 5);

  const closeMobile = () => isMobile && setSidebarOpen(false);

  return (
    <>
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setSidebarOpen(false)} />
      )}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-800 flex flex-col transition-transform duration-200',
          !sidebarOpen && isMobile && '-translate-x-full',
          !sidebarOpen && !isMobile && '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-200 dark:border-surface-800">
          <Logo size="sm" />
          {isMobile && (
            <button onClick={() => setSidebarOpen(false)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800">
              <X size={20} className="text-surface-500" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMobile}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
                )
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}

          {favoriteProjects.length > 0 && (
            <div className="pt-4 mt-4 border-t border-surface-200 dark:border-surface-800">
              <p className="px-3 mb-2 text-xs font-semibold text-surface-400 uppercase tracking-wider">Favorites</p>
              {favoriteProjects.map((project) => (
                <NavLink
                  key={project.id}
                  to={`/projects/${project.id}`}
                  onClick={closeMobile}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                    location.pathname === `/projects/${project.id}`
                      ? 'bg-surface-100 dark:bg-surface-800 text-surface-900 dark:text-surface-100'
                      : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
                  )}
                >
                  <Star size={16} className="text-yellow-500 fill-yellow-500" />
                  <span className="truncate">{project.name}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>
      </aside>
    </>
  );
};
