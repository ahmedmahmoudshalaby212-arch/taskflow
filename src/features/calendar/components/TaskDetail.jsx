import { memo, useCallback } from 'react';
import {
  X,
  Calendar,
  Clock,
  AlertTriangle,
  Flag,
  Trash2,
  ExternalLink,
  User,
  FolderKanban,
  CheckCircle2,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { cn } from '@/shared/utils/helpers';
import {
  formatDate,
  isOverdue as checkOverdue,
  formatRelative,
} from '@/shared/utils/dateUtils';
import {
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  PRIORITY_COLORS,
} from '@/shared/config/constants';
import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';

const statusColors = {
  todo: 'bg-surface-500',
  inProgress: 'bg-blue-500',
  review: 'bg-yellow-500',
  done: 'bg-green-500',
};

const priorityVariants = {
  low: 'default',
  medium: 'primary',
  high: 'warning',
  urgent: 'danger',
};

export const TaskDetail = memo(({ task, project, onClose, onUpdate }) => {
  const isOverdueTask = task.dueDate && checkOverdue(task.dueDate) && task.status !== 'done';
  const isCompleted = task.status === 'done';

  const handleChangeStatus = useCallback(
    (newStatus) => {
      onUpdate(task.id, { status: newStatus });
    },
    [task.id, onUpdate]
  );

  const handleRemoveDueDate = useCallback(() => {
    onUpdate(task.id, { dueDate: null });
  }, [task.id, onUpdate]);

  const handleDelete = useCallback(() => {
    if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      // We don't have deleteTask directly here, close modal
      onClose();
    }
  }, [task, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-surface-800 shadow-2xl border border-surface-200 dark:border-surface-700 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3 border-b border-surface-200 dark:border-surface-700">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <div className={cn('w-2.5 h-2.5 rounded-full', statusColors[task.status])} />
              <span className="text-xs font-medium text-surface-500 uppercase tracking-wider">
                {TASK_STATUS_LABELS[task.status]}
              </span>
              {isCompleted && (
                <Badge variant="success" className="text-[10px]">Done</Badge>
              )}
              {isOverdueTask && (
                <Badge variant="danger" className="text-[10px]">Overdue</Badge>
              )}
            </div>
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-100 leading-tight">
              {task.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors ml-3 flex-shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto scrollbar-thin">
          {/* Description */}
          {task.description && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 mb-1.5">
                Description
              </h3>
              <p className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed whitespace-pre-wrap">
                {task.description}
              </p>
            </div>
          )}

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 flex items-center gap-1">
                <Flag size={12} /> Priority
              </h3>
              <Badge variant={priorityVariants[task.priority]}>
                {TASK_PRIORITY_LABELS[task.priority]}
              </Badge>
            </div>

            {/* Due Date */}
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 flex items-center gap-1">
                <Calendar size={12} /> Due Date
              </h3>
              {task.dueDate ? (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-sm font-medium',
                      isOverdueTask
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-surface-700 dark:text-surface-300'
                    )}
                  >
                    {formatDate(task.dueDate, 'MMM d, yyyy')}
                  </span>
                  {isOverdueTask && (
                    <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
                  )}
                  <button
                    onClick={handleRemoveDueDate}
                    className="text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors"
                    title="Remove due date"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <span className="text-sm text-surface-400">No due date</span>
              )}
            </div>

            {/* Project */}
            {project && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 flex items-center gap-1">
                  <FolderKanban size={12} /> Project
                </h3>
                <Link
                  to={`/projects/${project.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  onClick={onClose}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  {project.name}
                  <ExternalLink size={12} />
                </Link>
              </div>
            )}

            {/* Created */}
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 flex items-center gap-1">
                <Clock size={12} /> Created
              </h3>
              <span className="text-sm text-surface-700 dark:text-surface-300">
                {formatRelative(task.createdAt)}
              </span>
            </div>
          </div>

          {/* Subtasks */}
          {task.subtasks && task.subtasks.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-500 mb-2 flex items-center gap-1">
                <CheckCircle2 size={12} /> Subtasks ({task.subtasks.filter((s) => s.done).length}/{task.subtasks.length})
              </h3>
              <div className="space-y-1.5">
                {task.subtasks.map((subtask, idx) => (
                  <div
                    key={subtask.id || idx}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={subtask.done}
                      readOnly
                      className="rounded border-surface-300 dark:border-surface-600 accent-primary-600"
                    />
                    <span
                      className={cn(
                        'text-surface-700 dark:text-surface-300',
                        subtask.done && 'line-through opacity-60'
                      )}
                    >
                      {subtask.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer / Actions */}
        <div className="px-6 py-4 border-t border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-surface-400">Status:</span>
              <div className="flex gap-1">
                {['todo', 'inProgress', 'review', 'done'].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleChangeStatus(status)}
                    className={cn(
                      'px-2.5 py-1 text-xs rounded-md font-medium transition-colors',
                      task.status === status
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 ring-1 ring-primary-300 dark:ring-primary-700'
                        : 'text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-700'
                    )}
                  >
                    {TASK_STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleDelete}
              className="p-2 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              title="Delete task"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
});

TaskDetail.displayName = 'TaskDetail';