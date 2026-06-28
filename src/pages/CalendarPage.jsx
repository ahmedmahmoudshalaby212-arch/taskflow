import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTaskStore } from '../stores/useTaskStore';
import { getMonthDays, getWeekDays, addMonths, subMonths, addWeeks, subWeeks, isSameDay, isSameMonth, isToday, format, formatDate } from '../utils/dateUtils';
import { PRIORITY_DOT_COLORS } from '../utils/constants';
import { cn } from '../utils/helpers';
import { Button } from '../components/ui/Button';

const CalendarDay = ({ day, tasks, currentMonth, onDayClick }) => (
  <div
    onClick={() => onDayClick(day)}
    className={cn(
      'min-h-[100px] p-2 border border-surface-200 dark:border-surface-700 rounded-lg cursor-pointer transition-colors hover:bg-surface-50 dark:hover:bg-surface-800/50',
      !isSameMonth(day, currentMonth) && 'opacity-40',
      isToday(day) && 'ring-2 ring-primary-500 bg-primary-50/50 dark:bg-primary-900/10'
    )}
  >
    <span className={cn('text-sm font-medium', isToday(day) ? 'text-primary-600 dark:text-primary-400' : 'text-surface-600 dark:text-surface-400')}>
      {format(day, 'd')}
    </span>
    <div className="mt-1 space-y-1">
      {tasks.slice(0, 3).map((task) => (
        <div key={task.id} className="flex items-center gap-1 text-xs truncate">
          <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', PRIORITY_DOT_COLORS[task.priority])} />
          <span className="truncate text-surface-700 dark:text-surface-300">{task.title}</span>
        </div>
      ))}
      {tasks.length > 3 && <span className="text-xs text-surface-400">+{tasks.length - 3} more</span>}
    </div>
  </div>
);

export default function CalendarPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month');

  const days = useMemo(() => view === 'month' ? getMonthDays(currentDate) : getWeekDays(currentDate), [currentDate, view]);
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const tasksByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      if (task.dueDate) {
        const key = format(new Date(task.dueDate), 'yyyy-MM-dd');
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(task);
      }
    });
    return map;
  }, [tasks]);

  const navigate = (direction) => {
    if (view === 'month') {
      setCurrentDate(direction === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
    } else {
      setCurrentDate(direction === 'next' ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Calendar</h1>
          <p className="text-surface-500">{format(currentDate, 'MMMM yyyy')}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-lg">
            <button onClick={() => setView('month')} className={cn('px-3 py-1.5 text-sm rounded-md', view === 'month' ? 'bg-white dark:bg-surface-700 shadow-sm font-medium' : 'text-surface-500')}>Month</button>
            <button onClick={() => setView('week')} className={cn('px-3 py-1.5 text-sm rounded-md', view === 'week' ? 'bg-white dark:bg-surface-700 shadow-sm font-medium' : 'text-surface-500')}>Week</button>
          </div>
          <button onClick={() => navigate('prev')} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"><ChevronLeft size={20} /></button>
          <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-sm rounded-lg border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800">Today</button>
          <button onClick={() => navigate('next')} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"><ChevronRight size={20} /></button>
        </div>
      </div>

      <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-4">
        <div className="grid grid-cols-7 mb-2">
          {weekDays.map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-surface-500 py-2">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const dayTasks = tasksByDate.get(key) || [];
            return <CalendarDay key={key} day={day} tasks={dayTasks} currentMonth={currentDate} onDayClick={() => {}} />;
          })}
        </div>
      </div>
    </div>
  );
}
