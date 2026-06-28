import { useState, useEffect, useCallback } from 'react';
import { Sun, Moon, Monitor, Download, Timer, Focus, Keyboard, PanelLeft, PanelRight } from 'lucide-react';
import { useUIStore } from '@/shared/lib/store/useUIStore';
import { usePomodoroStore } from '@/features/pomodoro/store/usePomodoroStore';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useExport } from '@/shared/hooks/useExport';
import { THEMES } from '@/shared/config/constants';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/utils/helpers';
import toast from 'react-hot-toast';

const themeOptions = [
  { id: THEMES.LIGHT, label: 'Light', icon: Sun },
  { id: THEMES.DARK, label: 'Dark', icon: Moon },
  { id: THEMES.SYSTEM, label: 'System', icon: Monitor },
];

export default function SettingsPage() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const focusMode = useUIStore((s) => s.focusMode);
  const toggleFocusMode = useUIStore((s) => s.toggleFocusMode);
  const sidebarPosition = useUIStore((s) => s.sidebarPosition);
  const setSidebarPosition = useUIStore((s) => s.setSidebarPosition);
  const { exportJSON, exportCSV } = useExport();
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useProjectStore((s) => s.projects);

  // Pomodoro
  const { isRunning, timeRemaining, sessionsCompleted, workDuration, breakDuration, isBreak, start, pause, tick, setWorkDuration, setBreakDuration } = usePomodoroStore();
  const resetPomodoro = () => usePomodoroStore.getState().reset(usePomodoroStore.getState());

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const handleExportJSON = () => {
    exportJSON({ projects, tasks, exportedAt: new Date().toISOString() }, 'taskflow-export');
    toast.success('Exported as JSON');
  };

  const handleExportCSV = () => {
    const data = tasks.map((t) => ({
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate || '',
      projectId: t.projectId,
      createdAt: t.createdAt,
    }));
    exportCSV(data, 'taskflow-tasks');
    toast.success('Exported as CSV');
  };

  return (
    <div className="p-6 space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Settings</h1>
        <p className="text-surface-500">Manage your preferences</p>
      </div>

      {/* Theme */}
      <section>
        <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-3">Appearance</h2>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTheme(id)}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors',
                theme === id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'
              )}
            >
              <Icon size={24} className={theme === id ? 'text-primary-600' : 'text-surface-400'} />
              <span className={cn('text-sm font-medium', theme === id ? 'text-primary-700 dark:text-primary-400' : 'text-surface-600 dark:text-surface-400')}>{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Focus Mode */}
      <section>
        <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-3">Focus Mode</h2>
        <div className="flex items-center justify-between p-4 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800">
          <div className="flex items-center gap-3">
            <Focus size={20} className="text-surface-500" />
            <div>
              <p className="text-sm font-medium text-surface-900 dark:text-surface-100">Distraction-free mode</p>
              <p className="text-xs text-surface-500">Hides sidebar and navbar</p>
            </div>
          </div>
          <button
            onClick={toggleFocusMode}
            className={cn('w-12 h-6 rounded-full transition-colors relative', focusMode ? 'bg-primary-600' : 'bg-surface-300 dark:bg-surface-600')}
          >
            <div className={cn('w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform', focusMode ? 'translate-x-6' : 'translate-x-0.5')} />
          </button>
        </div>
      </section>

      {/* Pomodoro Timer */}
      <section>
        <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-3">Pomodoro Timer</h2>
        <div className="p-6 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 text-center">
          <div className={cn('text-5xl font-mono font-bold mb-4', isBreak ? 'text-green-500' : 'text-surface-900 dark:text-white')}>
            {formatTime(timeRemaining)}
          </div>
          <p className="text-sm text-surface-500 mb-4">{isBreak ? 'Break time!' : 'Focus time'} - {sessionsCompleted} sessions</p>
          <div className="flex justify-center gap-3">
            {isRunning ? (
              <Button variant="secondary" onClick={pause}>Pause</Button>
            ) : (
              <Button onClick={start}>Start</Button>
            )}
            <Button variant="ghost" onClick={resetPomodoro}>Reset</Button>
          </div>
          <div className="mt-4 flex justify-center gap-4">
            <div className="text-center">
              <label className="text-xs text-surface-500">Work (min)</label>
              <input type="number" value={workDuration} onChange={(e) => setWorkDuration(Number(e.target.value))} min={1} max={60} className="w-16 mt-1 px-2 py-1 text-center rounded border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm" />
            </div>
            <div className="text-center">
              <label className="text-xs text-surface-500">Break (min)</label>
              <input type="number" value={breakDuration} onChange={(e) => setBreakDuration(Number(e.target.value))} min={1} max={30} className="w-16 mt-1 px-2 py-1 text-center rounded border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm" />
            </div>
          </div>
        </div>
      </section>

      {/* Export */}
      <section>
        <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-3">Export Data</h2>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleExportJSON}><Download size={16} /> Export JSON</Button>
          <Button variant="secondary" onClick={handleExportCSV}><Download size={16} /> Export CSV</Button>
        </div>
      </section>

      {/* Keyboard Shortcuts */}
      <section>
        <h2 className="text-lg font-semibold text-surface-900 dark:text-white mb-3">Keyboard Shortcuts</h2>
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 divide-y divide-surface-200 dark:divide-surface-700">
          {[
            { keys: 'Ctrl + K', desc: 'Open Command Palette' },
            { keys: 'Ctrl + B', desc: 'Toggle Sidebar' },
            { keys: 'Ctrl + Shift + F', desc: 'Focus Mode' },
          ].map(({ keys, desc }) => (
            <div key={keys} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-surface-700 dark:text-surface-300">{desc}</span>
              <kbd className="px-2 py-1 text-xs font-mono bg-surface-100 dark:bg-surface-800 rounded text-surface-600 dark:text-surface-400">{keys}</kbd>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
