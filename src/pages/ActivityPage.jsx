import { useMemo } from 'react';
import { FolderPlus, FolderEdit, Trash2, Plus, Edit, ArrowRight, CheckCircle } from 'lucide-react';
import { useActivityStore } from '../stores/useActivityStore';
import { ACTIVITY_TYPES } from '../utils/constants';
import { formatRelative } from '../utils/dateUtils';
import { cn } from '../utils/helpers';

const activityConfig = {
  [ACTIVITY_TYPES.PROJECT_CREATED]: { icon: FolderPlus, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  [ACTIVITY_TYPES.PROJECT_UPDATED]: { icon: FolderEdit, color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  [ACTIVITY_TYPES.PROJECT_DELETED]: { icon: Trash2, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' },
  [ACTIVITY_TYPES.TASK_CREATED]: { icon: Plus, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
  [ACTIVITY_TYPES.TASK_UPDATED]: { icon: Edit, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  [ACTIVITY_TYPES.TASK_MOVED]: { icon: ArrowRight, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  [ACTIVITY_TYPES.TASK_COMPLETED]: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
};

export default function ActivityPage() {
  const activities = useActivityStore((s) => s.activities);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Activity</h1>
        <p className="text-surface-500">{activities.length} events logged</p>
      </div>

      <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
        {activities.length === 0 ? (
          <p className="text-center text-surface-400 py-8">No activity yet</p>
        ) : (
          <div className="space-y-0">
            {activities.map((activity, idx) => {
              const config = activityConfig[activity.type] || activityConfig[ACTIVITY_TYPES.TASK_UPDATED];
              const Icon = config.icon;
              return (
                <div key={activity.id} className="flex gap-4 py-4 relative">
                  {idx < activities.length - 1 && (
                    <div className="absolute left-5 top-12 bottom-0 w-px bg-surface-200 dark:bg-surface-700" />
                  )}
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10', config.bg)}>
                    <Icon size={18} className={config.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-surface-900 dark:text-surface-100">
                      <span className="font-medium">{activity.entityName}</span>
                      {' '}
                      <span className="text-surface-500">
                        {activity.type.replace(/_/g, ' ').toLowerCase()}
                        {activity.metadata?.from && ` from ${activity.metadata.from} to ${activity.metadata.to}`}
                      </span>
                    </p>
                    <p className="text-xs text-surface-400 mt-0.5">{formatRelative(activity.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
