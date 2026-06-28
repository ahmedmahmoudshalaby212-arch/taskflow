import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellOff,
  CheckCheck,
  Trash2,
  Clock,
  AlertTriangle,
  Calendar,
  Activity,
  Info,
  ArrowLeft,
  Filter,
  X,
} from 'lucide-react';
import { useNotificationStore } from '@/features/notifications/store/useNotificationStore';
import { formatRelative } from '@/shared/utils/dateUtils';
import { cn } from '@/shared/utils/helpers';
import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';
import { EmptyState } from '@/shared/components/ui/EmptyState';

// ─── Notification type config ──────────────────────────────────────────────
const NOTIFICATION_ICONS = {
  deadline: Clock,
  overdue: AlertTriangle,
  upcoming: Calendar,
  activity: Activity,
  info: Info,
};

const NOTIFICATION_COLORS = {
  deadline: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
  overdue: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  upcoming: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  activity: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  info: 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400',
};

const NOTIFICATION_LABELS = {
  deadline: 'Deadline',
  overdue: 'Overdue',
  upcoming: 'Upcoming',
  activity: 'Activity',
  info: 'Info',
};

// ─── Single notification item ──────────────────────────────────────────────
const NotificationItem = ({ notification, onMarkRead, onDismiss }) => {
  const Icon = NOTIFICATION_ICONS[notification.type] || Info;
  const colorClass = NOTIFICATION_COLORS[notification.type] || NOTIFICATION_COLORS.info;

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg transition-colors group',
        notification.read
          ? 'bg-white dark:bg-surface-900'
          : 'bg-primary-50/50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30'
      )}
    >
      {/* Icon */}
      <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', colorClass)}>
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <Badge variant={notification.type === 'overdue' ? 'danger' : notification.type === 'deadline' ? 'warning' : 'default'} className="text-[10px] uppercase">
            {NOTIFICATION_LABELS[notification.type] || notification.type}
          </Badge>
          {!notification.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
          )}
        </div>
        <p className="text-sm font-medium text-surface-900 dark:text-surface-100">
          {notification.title}
        </p>
        <p className="text-sm text-surface-500 mt-0.5">
          {notification.message}
        </p>
        <p className="text-xs text-surface-400 mt-1">
          {formatRelative(notification.createdAt)}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {!notification.read && (
          <button
            onClick={() => onMarkRead(notification.id)}
            className="p-1.5 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
            title="Mark as read"
          >
            <CheckCheck size={16} />
          </button>
        )}
        <button
          onClick={() => onDismiss(notification.id)}
          className="p-1.5 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          title="Dismiss"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

// ─── Notification Center Page ──────────────────────────────────────────────
export default function NotificationCenter() {
  const notifications = useNotificationStore((s) => s.notifications);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const dismiss = useNotificationStore((s) => s.dismiss);
  const dismissAll = useNotificationStore((s) => s.dismissAll);

  const [filter, setFilter] = useState('all');

  // Filter options
  const filterOptions = useMemo(() => {
    const types = new Set(notifications.map((n) => n.type));
    return [
      { value: 'all', label: 'All', count: notifications.length },
      { value: 'unread', label: 'Unread', count: notifications.filter((n) => !n.read).length },
      ...Array.from(types).map((type) => ({
        value: type,
        label: NOTIFICATION_LABELS[type] || type,
        count: notifications.filter((n) => n.type === type).length,
      })),
    ];
  }, [notifications]);

  // Filtered notifications
  const filteredNotifications = useMemo(() => {
    if (filter === 'all') return notifications;
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = useCallback(
    (id) => markRead(id),
    [markRead]
  );

  const handleDismiss = useCallback(
    (id) => dismiss(id),
    [dismiss]
  );

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
            <Bell size={24} className="text-primary-500" />
            Notifications
          </h1>
          <p className="text-surface-500 text-sm mt-0.5">
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`
              : 'No unread notifications'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllRead}>
              <CheckCheck size={16} /> Mark all read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="ghost" size="sm" onClick={dismissAll} className="text-red-500 hover:text-red-600">
              <Trash2 size={16} /> Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {filterOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              'px-3 py-1.5 text-sm rounded-lg font-medium transition-colors',
              filter === option.value
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                : 'text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800'
            )}
          >
            {option.label}
            <span className="ml-1.5 text-xs opacity-60">({option.count})</span>
          </button>
        ))}
      </div>

      {/* Notification list */}
      <div className="space-y-2">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkRead={handleMarkRead}
              onDismiss={handleDismiss}
            />
          ))
        ) : (
          <EmptyState
            icon={BellOff}
            title="No notifications"
            description={
              filter === 'all'
                ? 'You\'re all caught up! Notifications will appear here when there\'s activity.'
                : `No ${filter} notifications found.`
            }
          />
        )}
      </div>
    </div>
  );
}