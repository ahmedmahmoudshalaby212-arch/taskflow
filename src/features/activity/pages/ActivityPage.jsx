import { useState, useMemo, useCallback } from 'react';
import {
  FolderPlus,
  FolderEdit,
  Trash2,
  Plus,
  Edit,
  ArrowRight,
  CheckCircle,
  Search,
  X,
  Calendar,
  Activity,
  Clock,
} from 'lucide-react';
import { useActivityStore } from '@/features/activity/store/useActivityStore';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { ACTIVITY_TYPES } from '@/shared/config/constants';
import { format, formatRelative, isToday, isYesterday, startOfDay, differenceInDays } from '@/shared/utils/dateUtils';
import { cn } from '@/shared/utils/helpers';
import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';
import { EmptyState } from '@/shared/components/ui/EmptyState';

// ─── Activity type configuration ───────────────────────────────────────────
const ACTIVITY_CONFIG = {
  [ACTIVITY_TYPES.PROJECT_CREATED]: {
    icon: FolderPlus,
    color: 'text-blue-600',
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    label: 'Project Created',
    badgeVariant: 'primary',
  },
  [ACTIVITY_TYPES.PROJECT_UPDATED]: {
    icon: FolderEdit,
    color: 'text-yellow-600',
    bg: 'bg-yellow-100 dark:bg-yellow-900/30',
    label: 'Project Updated',
    badgeVariant: 'warning',
  },
  [ACTIVITY_TYPES.PROJECT_DELETED]: {
    icon: Trash2,
    color: 'text-red-600',
    bg: 'bg-red-100 dark:bg-red-900/30',
    label: 'Project Deleted',
    badgeVariant: 'danger',
  },
  [ACTIVITY_TYPES.TASK_CREATED]: {
    icon: Plus,
    color: 'text-green-600',
    bg: 'bg-green-100 dark:bg-green-900/30',
    label: 'Task Created',
    badgeVariant: 'success',
  },
  [ACTIVITY_TYPES.TASK_UPDATED]: {
    icon: Edit,
    color: 'text-purple-600',
    bg: 'bg-purple-100 dark:bg-purple-900/30',
    label: 'Task Updated',
    badgeVariant: 'default',
  },
  [ACTIVITY_TYPES.TASK_MOVED]: {
    icon: ArrowRight,
    color: 'text-orange-600',
    bg: 'bg-orange-100 dark:bg-orange-900/30',
    label: 'Task Moved',
    badgeVariant: 'warning',
  },
  [ACTIVITY_TYPES.TASK_COMPLETED]: {
    icon: CheckCircle,
    color: 'text-green-600',
    bg: 'bg-green-100 dark:bg-green-900/30',
    label: 'Task Completed',
    badgeVariant: 'success',
  },
};

const TYPE_FILTERS = [
  { value: 'all', label: 'All' },
  { value: ACTIVITY_TYPES.PROJECT_CREATED, label: 'Project Created' },
  { value: ACTIVITY_TYPES.PROJECT_UPDATED, label: 'Project Updated' },
  { value: ACTIVITY_TYPES.PROJECT_DELETED, label: 'Project Deleted' },
  { value: ACTIVITY_TYPES.TASK_CREATED, label: 'Task Created' },
  { value: ACTIVITY_TYPES.TASK_UPDATED, label: 'Task Updated' },
  { value: ACTIVITY_TYPES.TASK_MOVED, label: 'Task Moved' },
  { value: ACTIVITY_TYPES.TASK_COMPLETED, label: 'Task Completed' },
];

// ─── Format a date into a human-readable group label ───────────────────────
const getDateGroupLabel = (date) => {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  const diff = differenceInDays(new Date(), date);
  if (diff <= 7) return 'Earlier this week';
  if (diff <= 30) return 'Earlier this month';
  return format(date, 'MMMM yyyy');
};

// ─── Single activity timeline item ─────────────────────────────────────────
const TimelineItem = ({ activity, isLast }) => {
  const config = ACTIVITY_CONFIG[activity.type] || ACTIVITY_CONFIG[ACTIVITY_TYPES.TASK_UPDATED];
  const Icon = config.icon;

  return (
    <div className="flex gap-4 py-3 relative group">
      {/* Connector line */}
      {!isLast && (
        <div className="absolute left-5 top-10 bottom-0 w-px bg-surface-200 dark:bg-surface-700 group-last:hidden" />
      )}

      {/* Icon circle */}
      <div
        className={cn(
          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 ring-2 ring-white dark:ring-surface-900',
          config.bg
        )}
      >
        <Icon size={18} className={config.color} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-1">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <Badge variant={config.badgeVariant} className="text-[10px] uppercase">
            {config.label}
          </Badge>
          {activity.projectName && (
            <span className="text-xs text-surface-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-surface-400" />
              {activity.projectName}
            </span>
          )}
        </div>

        <p className="text-sm text-surface-900 dark:text-surface-100 font-medium">
          {activity.entityName}
        </p>

        {activity.description && (
          <p className="text-sm text-surface-500 mt-0.5">{activity.description}</p>
        )}

        {/* Status change metadata */}
        {activity.metadata?.from && activity.metadata?.to && (
          <div className="flex items-center gap-1.5 mt-1 text-xs">
            <span className="px-1.5 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 font-medium capitalize">
              {activity.metadata.from}
            </span>
            <ArrowRight size={12} className="text-surface-400" />
            <span className="px-1.5 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 font-medium capitalize">
              {activity.metadata.to}
            </span>
          </div>
        )}

        <p className="text-xs text-surface-400 mt-1 flex items-center gap-1">
          <Clock size={10} />
          {formatRelative(activity.createdAt)}
        </p>
      </div>
    </div>
  );
};

// ─── Date group section ────────────────────────────────────────────────────
const DateGroup = ({ label, activities, isLastGroup }) => {
  if (activities.length === 0) return null;

  return (
    <div className="relative">
      {/* Date header */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-surface-900/90 backdrop-blur-sm py-3 border-b border-surface-100 dark:border-surface-800">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-surface-400" />
          <h3 className="text-sm font-semibold text-surface-700 dark:text-surface-300 uppercase tracking-wider">
            {label}
          </h3>
          <span className="text-xs text-surface-400 ml-auto">
            {activities.length} event{activities.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Activities */}
      <div className="pl-2">
        {activities.map((activity, idx) => (
          <TimelineItem
            key={activity.id}
            activity={activity}
            isLast={idx === activities.length - 1 && isLastGroup}
          />
        ))}
      </div>
    </div>
  );
};

// ─── Main Activity Page ────────────────────────────────────────────────────
export default function ActivityPage() {
  const activities = useActivityStore((s) => s.activities);
  const projects = useProjectStore((s) => s.projects);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');

  // Build project filter options
  const projectOptions = useMemo(() => {
    const projectIds = new Set(activities.map((a) => a.projectId).filter(Boolean));
    return projects.filter((p) => projectIds.has(p.id));
  }, [activities, projects]);

  // Filtered activities
  const filteredActivities = useMemo(() => {
    let result = activities;

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter((a) => a.type === typeFilter);
    }

    // Project filter
    if (projectFilter !== 'all') {
      result = result.filter((a) => a.projectId === projectFilter);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.entityName?.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.projectName?.toLowerCase().includes(q) ||
          a.type?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [activities, typeFilter, projectFilter, searchQuery]);

  // Group by date
  const groupedActivities = useMemo(() => {
    const groups = new Map();

    for (let i = 0; i < filteredActivities.length; i++) {
      const activity = filteredActivities[i];
      const date = startOfDay(new Date(activity.createdAt));
      const label = getDateGroupLabel(date);

      if (!groups.has(label)) {
        groups.set(label, []);
      }
      groups.get(label).push(activity);
    }

    // Sort groups: Today first, then Yesterday, then reverse chronological
    const order = ['Today', 'Yesterday', 'Earlier this week', 'Earlier this month'];
    const sorted = Array.from(groups.entries()).sort((a, b) => {
      const aIdx = order.indexOf(a[0]);
      const bIdx = order.indexOf(b[0]);
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
      if (aIdx !== -1) return -1;
      if (bIdx !== -1) return 1;
      // For month labels, compare dates
      return new Date(b[1][0].createdAt) - new Date(a[1][0].createdAt);
    });

    return sorted;
  }, [filteredActivities]);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setTypeFilter('all');
    setProjectFilter('all');
  }, []);

  const hasActiveFilters = typeFilter !== 'all' || projectFilter !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
          <Activity size={24} className="text-primary-500" />
          Activity Timeline
        </h1>
        <p className="text-surface-500 text-sm mt-0.5">
          {activities.length} total event{activities.length !== 1 ? 's' : ''} logged
          {hasActiveFilters && ` · ${filteredActivities.length} matching`}
        </p>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400"
          />
          <input
            type="text"
            placeholder="Search activities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Type filter */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-700 dark:text-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
        >
          {TYPE_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        {/* Project filter */}
        {projectOptions.length > 0 && (
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-700 dark:text-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
          >
            <option value="all">All Projects</option>
            {projectOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X size={14} /> Clear
          </Button>
        )}
      </div>

      {/* Timeline */}
      <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 shadow-sm">
        {groupedActivities.length > 0 ? (
          <div className="divide-y divide-surface-100 dark:divide-surface-800">
            {groupedActivities.map(([label, groupActivities], groupIdx) => (
              <DateGroup
                key={label}
                label={label}
                activities={groupActivities}
                isLastGroup={groupIdx === groupedActivities.length - 1}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Activity}
            title={hasActiveFilters ? 'No matching activities' : 'No activity yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'Activity will appear here as you create and manage projects and tasks.'
            }
            action={
              hasActiveFilters ? (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null
            }
          />
        )}
      </div>
    </div>
  );
}