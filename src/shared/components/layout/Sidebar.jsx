import { useMemo, useCallback, useState, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Star, X, Zap, ChevronLeft, ChevronRight, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import { NAV_ITEMS } from '@/shared/config/navigation';
import { cn } from '@/shared/utils/helpers';
import { useUIStore } from '@/shared/lib/store/useUIStore';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { useClickOutside } from '@/shared/hooks/useClickOutside';
import { Avatar } from '@/shared/components/ui/Avatar';

export const Sidebar = () => {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const sidebarPosition = useUIStore((s) => s.sidebarPosition);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const toggleSidebarCollapsed = useUIStore((s) => s.toggleSidebarCollapsed);
  const projects = useProjectStore((s) => s.projects);
  const favoriteIds = useProjectStore((s) => s.favoriteIds);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const location = useLocation();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  useClickOutside(userMenuRef, () => setShowUserMenu(false));

  const isLeft = sidebarPosition === 'left';
  const isCollapsed = sidebarCollapsed && !isMobile;

  const favoriteProjects = useMemo(
    () => projects.filter((p) => favoriteIds.includes(p.id)).slice(0, 5),
    [projects, favoriteIds]
  );
  const closeMobile = useCallback(
    () => isMobile && setSidebarOpen(false),
    [isMobile, setSidebarOpen]
  );

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={cn(
          'fixed top-0 z-50 flex h-full flex-col border-r bg-white transition-all duration-300 dark:border-surface-800 dark:bg-surface-900',
          isLeft ? 'left-0 border-r' : 'right-0 border-l',
          isCollapsed ? 'w-16' : 'w-64',
          !sidebarOpen && '-translate-x-full',
          !sidebarOpen && !isLeft && 'translate-x-full',
          isMobile && (sidebarOpen ? 'translate-x-0' : isLeft ? '-translate-x-full' : 'translate-x-full')
        )}
      >
        {/* Logo + Brand */}
        <div className={cn(
          'flex items-center border-b border-surface-200 dark:border-surface-800',
          isCollapsed ? 'justify-center py-4' : 'justify-between px-5 py-4'
        )}>
          <div className={cn('flex items-center gap-2', isCollapsed && 'flex-col')}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg shadow-primary-500/20">
              <LayoutDashboard size={18} className="text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <span className="text-lg font-extrabold tracking-tight text-surface-900 dark:text-white">
                  Routine<span className="text-primary-600">Flow</span>
                </span>
              </div>
            )}
          </div>
          {!isCollapsed && isMobile && (
            <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 hover:bg-surface-100 dark:hover:bg-surface-800">
              <X size={18} className="text-surface-500" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className={cn('scrollbar-thin flex-1 space-y-0.5 overflow-y-auto', isCollapsed ? 'px-2 py-3' : 'px-3 py-4')}>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMobile}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center rounded-xl text-sm font-medium transition-all duration-150',
                  isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5',
                  isActive
                    ? 'bg-gradient-to-r from-primary-50 to-primary-100/50 text-primary-700 dark:from-primary-900/30 dark:to-primary-900/10 dark:text-primary-400 shadow-sm'
                    : 'text-surface-600 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-800'
                )
              }
            >
              <Icon size={isCollapsed ? 20 : 20} className="flex-shrink-0" />
              {!isCollapsed && <span className="truncate">{label}</span>}
              {isCollapsed && (
                <span className="absolute left-16 z-50 hidden rounded-lg bg-surface-800 px-2 py-1 text-xs text-white shadow-lg group-hover:block">
                  {label}
                </span>
              )}
            </NavLink>
          ))}

          {/* Favorites */}
          {favoriteProjects.length > 0 && !isCollapsed && (
            <div className="mt-4 border-t border-surface-200 pt-4 dark:border-surface-800">
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-surface-400">
                Favorites
              </p>
              {favoriteProjects.map((project) => (
                <NavLink
                  key={project.id}
                  to={`/projects/${project.id}`}
                  onClick={closeMobile}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                    location.pathname === `/projects/${project.id}`
                      ? 'bg-surface-100 text-surface-900 dark:bg-surface-800 dark:text-surface-100'
                      : 'text-surface-600 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-800'
                  )}
                >
                  <Star size={14} className="flex-shrink-0 fill-yellow-500 text-yellow-500" />
                  <span className="truncate">{project.name}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        {/* Collapse toggle (desktop only) */}
        {!isMobile && (
          <button
            onClick={toggleSidebarCollapsed}
            className={cn(
              'flex items-center justify-center border-t border-surface-200 py-3 text-surface-400 hover:bg-surface-50 dark:border-surface-800 dark:hover:bg-surface-800 transition-colors',
              isCollapsed ? 'px-0' : 'px-5'
            )}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!isCollapsed && <span className="ml-2 text-xs">Collapse</span>}
          </button>
        )}

        {/* User Profile Section */}
        <div className={cn(
          'border-t border-surface-200 dark:border-surface-800',
          isCollapsed ? 'p-2' : 'px-4 py-3'
        )} ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={cn(
              'flex w-full items-center rounded-xl transition-colors hover:bg-surface-50 dark:hover:bg-surface-800',
              isCollapsed ? 'justify-center p-2' : 'gap-3 p-2'
            )}
          >
            <Avatar name={user?.name} size={isCollapsed ? 'sm' : 'sm'} />
            {!isCollapsed && (
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">
                  {user?.name || 'User'}
                </p>
                <p className="text-[10px] text-surface-400 truncate">{user?.email || ''}</p>
              </div>
            )}
          </button>

          {/* User dropdown menu */}
          {showUserMenu && (
            <div className={cn(
              'absolute bottom-full left-2 right-2 mb-1 rounded-xl border border-surface-200 bg-white py-1.5 shadow-xl dark:border-surface-700 dark:bg-surface-800',
              isCollapsed && 'left-1 right-1'
            )}>
              <button
                onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700 rounded-lg"
              >
                <Settings size={14} /> Settings
              </button>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};