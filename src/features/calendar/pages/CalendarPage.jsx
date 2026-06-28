import { useState, useMemo, useCallback, memo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  AlertTriangle,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import {
  getMonthDays,
  addMonths,
  subMonths,
  isSameDay,
  isSameMonth,
  isToday,
  format,
  isOverdue,
} from '@/shared/utils/dateUtils';
import { PRIORITY_DOT_COLORS, TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '@/shared/config/constants';
import { cn } from '@/shared/utils/helpers';
import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';
import { Modal } from '@/shared/components/ui/Modal';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { TaskDetail } from '../components/TaskDetail';

// ─── Optimized CalendarDay with React.memo ─────────────────────────────────
const CalendarDay = memo(({ day, tasks, currentMonth, onDayClick, onTaskClick, onDrop }) => {
  const isCurrentMonth = isSameMonth(day, currentMonth);
  const isTodayDate = isToday(day);
  const hasOverdue = tasks.some((t) => t.dueDate && isOverdue(t.dueDate) && t.status !== 'done');

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('text/plain');
      if (taskId) {
        onDrop(taskId, day);
      }
    },
    [day, onDrop]
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => onDayClick(day)}
      className={cn(
        'min-h-[110px] p-2 border border-surface-200 dark:border-surface-700 rounded-lg cursor-pointer transition-all duration-150',
        'hover:bg-surface-50 dark:hover:bg-surface-800/50 hover:shadow-sm',
        !isCurrentMonth && 'opacity-40',
        isTodayDate &&
          'ring-2 ring-primary-500 bg-primary-50/50 dark:bg-primary-900/10',
        hasOverdue && 'ring-1 ring-red-300 dark:ring-red-800/50'
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className={cn(
            'text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full',
            isTodayDate
              ? 'bg-primary-600 text-white'
              : 'text-surface-600 dark:text-surface-400'
          )}
        >
          {format(day, 'd')}
        </span>
        {hasOverdue && (
          <AlertTriangle size={12} className="text-red-500" />
        )}
      </div>

      <div className="space-y-1">
        {tasks.slice(0, 3).map((task) => (
          <div
            key={task.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', task.id);
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              onTaskClick(task);
            }}
            className={cn(
              'flex items-center gap-1.5 text-xs px-1.5 py-1 rounded-md transition-colors cursor-grab active:cursor-grabbing',
              'hover:bg-surface-100 dark:hover:bg-surface-700/50 group',
              task.status === 'done'
                ? 'opacity-60 line-through'
                : task.dueDate && isOverdue(task.dueDate)
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                  : 'text-surface-700 dark:text-surface-300'
            )}
          >
            <div
              className={cn(
                'w-1.5 h-1.5 rounded-full flex-shrink-0',
                PRIORITY_DOT_COLORS[task.priority]
              )}
            />
            <span className="truncate flex-1">{task.title}</span>
            {task.status === 'done' && (
              <span className="text-green-500 text-[10px] font-medium">✓</span>
            )}
          </div>
        ))}
        {tasks.length > 3 && (
          <div className="text-xs text-primary-600 dark:text-primary-400 font-medium px-1.5">
            +{tasks.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
});

CalendarDay.displayName = 'CalendarDay';

// ─── Weekday header ────────────────────────────────────────────────────────
const WeekdayHeader = memo(({ label }) => (
  <div className="text-center text-xs font-semibold text-surface-500 dark:text-surface-400 py-2 uppercase tracking-wider">
    {label}
  </div>
));
WeekdayHeader.displayName = 'WeekdayHeader';

// ─── Main Calendar Page ────────────────────────────────────────────────────
export default function CalendarPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const updateTask = useTaskStore((s) => s.updateTask);
  const projects = useProjectStore((s) => s.projects);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  const weekDays = useMemo(() => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], []);

  // Memoized days array
  const days = useMemo(
    () => getMonthDays(currentDate),
    [currentDate]
  );

  // Memoized tasks grouped by date — O(n) single pass
  const tasksByDate = useMemo(() => {
    const map = new Map();
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      if (task.dueDate) {
        const key = format(new Date(task.dueDate), 'yyyy-MM-dd');
        if (!map.has(key)) {
          map.set(key, []);
        }
        map.get(key).push(task);
      }
    }
    return map;
  }, [tasks]);

  // Memoized project lookup
  const projectMap = useMemo(() => {
    const map = new Map();
    for (let i = 0; i < projects.length; i++) {
      map.set(projects[i].id, projects[i]);
    }
    return map;
  }, [projects]);

  // Memoized task count for header
  const totalTasksOnCalendar = useMemo(() => {
    let count = 0;
    tasksByDate.forEach((t) => (count += t.length));
    return count;
  }, [tasksByDate]);

  // Navigation handlers
  const goToPrevMonth = useCallback(
    () => setCurrentDate((d) => subMonths(d, 1)),
    []
  );
  const goToNextMonth = useCallback(
    () => setCurrentDate((d) => addMonths(d, 1)),
    []
  );
  const goToToday = useCallback(() => setCurrentDate(new Date()), []);

  // Day click — could be used to create a new task on that day
  const handleDayClick = useCallback((day) => {
    setSelectedDay(day);
  }, []);

  // Task click — open detail modal
  const handleTaskClick = useCallback((task) => {
    setSelectedTask(task);
  }, []);

  // Close detail modal
  const closeTaskDetail = useCallback(() => {
    setSelectedTask(null);
  }, []);

  // Drag-and-drop: move task to a new date
  const handleDrop = useCallback(
    (taskId, targetDay) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;

      const currentDueDate = task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : null;
      const targetDate = format(targetDay, 'yyyy-MM-dd');

      // Only update if the date actually changed
      if (currentDueDate !== targetDate) {
        updateTask(taskId, {
          dueDate: targetDay.toISOString(),
        });
      }
    },
    [tasks, updateTask]
  );

  // Memoized day renderer to avoid re-creating callbacks
  const renderDay = useCallback(
    (day) => {
      const key = format(day, 'yyyy-MM-dd');
      const dayTasks = tasksByDate.get(key) || [];
      return (
        <CalendarDay
          key={key}
          day={day}
          tasks={dayTasks}
          currentMonth={currentDate}
          onDayClick={handleDayClick}
          onTaskClick={handleTaskClick}
          onDrop={handleDrop}
        />
      );
    },
    [currentDate, tasksByDate, handleDayClick, handleTaskClick, handleDrop]
  );

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
            <CalendarIcon size={24} className="text-primary-500" />
            Calendar
          </h1>
          <p className="text-surface-500 text-sm mt-0.5">
            {format(currentDate, 'MMMM yyyy')} &middot; {totalTasksOnCalendar} task
            {totalTasksOnCalendar !== 1 ? 's' : ''} scheduled
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-lg">
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-white dark:bg-surface-700 shadow-sm font-medium"
            >
              Month
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={goToPrevMonth}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={goToToday}
              className="px-3 py-1.5 text-sm font-medium rounded-lg border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800 text-surface-700 dark:text-surface-300 transition-colors"
            >
              Today
            </button>

            <button
              onClick={goToNextMonth}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-surface-500">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800" />
          Overdue
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-primary-50 dark:bg-primary-900/10 border-2 border-primary-500" />
          Today
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 opacity-40" />
          Other month
        </div>
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-surface-400">Drag tasks between dates to reschedule</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 shadow-sm overflow-hidden">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 border-b border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-800/50">
          {weekDays.map((d) => (
            <WeekdayHeader key={d} label={d} />
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-px bg-surface-200 dark:bg-surface-700">
          {days.map(renderDay)}
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetail
          task={selectedTask}
          project={projectMap.get(selectedTask.projectId)}
          onClose={closeTaskDetail}
          onUpdate={updateTask}
        />
      )}
    </div>
  );
}