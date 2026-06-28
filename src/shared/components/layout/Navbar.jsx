import { useState, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  BellRing,
  Menu,
  Command,
  LogOut,
  Settings,
  CheckCheck,
  X,
  Clock,
  AlertTriangle,
  Calendar,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useUIStore } from '@/shared/lib/store/useUIStore';
import { useNotificationStore } from '@/features/notifications/store/useNotificationStore';
import { useClickOutside } from '@/shared/hooks/useClickOutside';
import { Avatar } from '@/shared/components/ui/Avatar';
import { formatRelative } from '@/shared/utils/dateUtils';
import { cn } from '@/shared/utils/helpers';

const NOTIF_ICONS = {
  deadline: Clock,
  overdue: AlertTriangle,
  upcoming: Calendar,
  activity: Activity,
};

const NOTIF_COLORS = {
  deadline: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
  overdue: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  upcoming: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  activity: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
};

export const Navbar = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const toggleCommandPalette = useUIStore((s) => s.toggleCommandPalette);
  const notifications = useNotificationStore((s) => s.notifications);
  const markRead = useNotificationStore((s) => s.markRead);
  const dismiss = useNotificationStore((s) => s.dismiss);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const recentUnread = useMemo(
    () => notifications.filter((n) => !n.read).slice(0, 5),
    [notifications]
  );

  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const dropdownRef = useRef(null);
  const notifPanelRef = useRef(null);

  useClickOutside(dropdownRef, () => setShowDropdown(false));
  useClickOutside(notifPanelRef, () => setShowNotifPanel(false));

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const handleBellClick = useCallback(() => {
    setShowNotifPanel((prev) => !prev);
  }, []);

  const handleMarkRead = useCallback(
    (id, e) => {
      e.stopPropagation();
      markRead(id);
    },
    [markRead]
  );

  const handleDismiss = useCallback(
    (id, e) => {
      e.stopPropagation();
      dismiss(id);
    },
    [dismiss]
  );

  const handleViewAll = useCallback(() => {
    setShowNotifPanel(false);
    navigate('/notifications');
  }, [navigate]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-surface-200 bg-white/80 px-4 backdrop-blur-md dark:border-surface-800 dark:bg-surface-900/80 lg:px-6">
      {/* Menu button */}
      <button
        onClick={toggleSidebar}
        className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Search bar */}
      <button
        onClick={toggleCommandPalette}
        className="hidden max-w-md flex-1 items-center gap-2 rounded-lg border border-surface-200 px-3 py-2 text-sm text-surface-400 hover:bg-surface-50 sm:flex dark:border-surface-700 dark:hover:bg-surface-800"
      >
        <Search size={16} />
        <span>Search...</span>
        <kbd className="ml-auto flex items-center gap-0.5 rounded bg-surface-100 px-1.5 py-0.5 text-xs text-surface-400 dark:bg-surface-800">
          <Command size={12} />K
        </kbd>
      </button>

      <div className="flex-1 sm:hidden" />

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Notification bell */}
        <div className="relative" ref={notifPanelRef}>
          <button
            onClick={handleBellClick}
            className="relative rounded-lg p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
          >
            {unreadCount > 0 ? <BellRing size={20} /> : <Bell size={20} />}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white leading-none px-1">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification dropdown panel */}
          {showNotifPanel && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-surface-200 bg-white shadow-2xl dark:border-surface-700 dark:bg-surface-800 overflow-hidden">
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200 dark:border-surface-700">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-surface-500" />
                  <span className="text-sm font-semibold text-surface-900 dark:text-surface-100">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-xs text-surface-400">({unreadCount} unread)</span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAllRead();
                    }}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification list */}
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {recentUnread.length > 0 ? (
                  recentUnread.map((notif) => {
                    const Icon = NOTIF_ICONS[notif.type] || Activity;
                    const colorClass = NOTIF_COLORS[notif.type] || NOTIF_COLORS.activity;
                    return (
                      <div
                        key={notif.id}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-surface-50 dark:hover:bg-surface-750 transition-colors border-b border-surface-100 dark:border-surface-700/50 last:border-0 group"
                      >
                        <div
                          className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                            colorClass
                          )}
                        >
                          <Icon size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">
                            {notif.title}
                          </p>
                          <p className="text-xs text-surface-500 truncate">{notif.message}</p>
                          <p className="text-[10px] text-surface-400 mt-0.5">
                            {formatRelative(notif.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => handleMarkRead(notif.id, e)}
                            className="p-1 rounded text-surface-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                            title="Mark as read"
                          >
                            <CheckCheck size={14} />
                          </button>
                          <button
                            onClick={(e) => handleDismiss(notif.id, e)}
                            className="p-1 rounded text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                            title="Dismiss"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-4 py-8 text-center">
                    <Bell size={24} className="mx-auto text-surface-300 dark:text-surface-600 mb-2" />
                    <p className="text-sm text-surface-500">No new notifications</p>
                    <p className="text-xs text-surface-400 mt-0.5">You're all caught up!</p>
                  </div>
                )}
              </div>

              {/* View all link */}
              <div className="border-t border-surface-200 dark:border-surface-700">
                <button
                  onClick={handleViewAll}
                  className="flex items-center justify-center gap-1 w-full px-4 py-2.5 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                >
                  View all notifications
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            <Avatar name={user?.name} size="sm" />
            <span className="hidden text-sm font-medium text-surface-700 md:block dark:text-surface-300">
              {user?.name}
            </span>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-surface-200 bg-white py-2 shadow-xl dark:border-surface-700 dark:bg-surface-800">
              <div className="border-b border-surface-200 px-4 py-2 dark:border-surface-700">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100">
                  {user?.name}
                </p>
                <p className="text-xs text-surface-500">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  navigate('/settings');
                  setShowDropdown(false);
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700"
              >
                <Settings size={16} /> Settings
              </button>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};