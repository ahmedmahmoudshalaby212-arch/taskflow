import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, Command, LogOut, Settings, User } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { useAuthStore } from '../../stores/useAuthStore';
import { useUIStore } from '../../stores/useUIStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useClickOutside } from '../../hooks/useClickOutside';
import { Avatar } from '../ui/Avatar';

export const Navbar = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const toggleCommandPalette = useUIStore((s) => s.toggleCommandPalette);
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  useClickOutside(dropdownRef, () => setShowDropdown(false));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-surface-900/80 backdrop-blur-md border-b border-surface-200 dark:border-surface-800 flex items-center px-4 lg:px-6 gap-4">
      <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500">
        <Menu size={20} />
      </button>

      <button
        onClick={toggleCommandPalette}
        className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border border-surface-200 dark:border-surface-700 text-sm text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800 flex-1 max-w-md"
      >
        <Search size={16} />
        <span>Search...</span>
        <kbd className="ml-auto flex items-center gap-0.5 text-xs text-surface-400 bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded">
          <Command size={12} />K
        </kbd>
      </button>

      <div className="flex-1 sm:hidden" />

      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800">
            <Avatar name={user?.name} size="sm" />
            <span className="hidden md:block text-sm font-medium text-surface-700 dark:text-surface-300">{user?.name}</span>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 shadow-xl py-2">
              <div className="px-4 py-2 border-b border-surface-200 dark:border-surface-700">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100">{user?.name}</p>
                <p className="text-xs text-surface-500">{user?.email}</p>
              </div>
              <button onClick={() => { navigate('/settings'); setShowDropdown(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700">
                <Settings size={16} /> Settings
              </button>
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
