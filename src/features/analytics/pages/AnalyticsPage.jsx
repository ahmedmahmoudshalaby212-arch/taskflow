import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  BarChart3,
  CalendarDays,
  FolderKanban,
} from 'lucide-react';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useActivityStore } from '@/features/activity/store/useActivityStore';
import {
  format,
  subDays,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  subMonths,
  differenceInDays,
} from '@/shared/utils/dateUtils';
import { cn } from '@/shared/utils/helpers';
import { TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '@/shared/config/constants';

// ─── Color palette ─────────────────────────────────────────────────────────
const COLORS = ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444', '#8b5cf6', '#06b6d4'];
const STATUS_FILLS = { todo: '#94a3b8', inProgress: '#3b82f6', review: '#f59e0b', done: '#22c55e' };
const PRIORITY_FILLS = { low: '#94a3b8', medium: '#3b82f6', high: '#f59e0b', urgent: '#ef4444' };

// ─── Custom tooltip ────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800/95 backdrop-blur-sm border border-surface-700 rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-surface-300 font-medium mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-surface-400">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span>{entry.name}:</span>
          <span className="font-medium text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Stat card ─────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, trend, trendUp, color }) => (
  <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 transition-shadow hover:shadow-sm">
    <div className="flex items-start justify-between">
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color)}>
        <Icon size={20} className="text-white" />
      </div>
      {trend !== undefined && (
        <div
          className={cn(
            'flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full',
            trendUp
              ? 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20'
              : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20'
          )}
        >
          {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trend}%
        </div>
      )}
    </div>
    <p className="mt-3 text-2xl font-bold text-surface-900 dark:text-white">{value}</p>
    <p className="text-sm text-surface-500">{label}</p>
    {sub && <p className="text-xs text-surface-400 mt-0.5">{sub}</p>}
  </div>
);

// ─── Chart card wrapper ────────────────────────────────────────────────────
const ChartCard = ({ title, subtitle, children, className }) => (
  <div
    className={cn(
      'bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5',
      className
    )}
  >
    <div className="mb-4">
      <h3 className="font-semibold text-surface-900 dark:text-white">{title}</h3>
      {subtitle && <p className="text-xs text-surface-500 mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </div>
);

// ─── Project performance row ───────────────────────────────────────────────
const ProjectRow = ({ project, tasks }) => {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const overdue = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done'
  ).length;
  const rate = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-surface-100 dark:border-surface-800 last:border-0">
      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">
          {project.name}
        </p>
        <p className="text-xs text-surface-500">{total} tasks</p>
      </div>
      <div className="flex items-center gap-3 text-xs">
        <span className={cn('font-medium', overdue > 0 ? 'text-red-500' : 'text-surface-400')}>
          {overdue} overdue
        </span>
        <div className="w-20 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              rate >= 80 ? 'bg-green-500' : rate >= 50 ? 'bg-yellow-500' : 'bg-red-500'
            )}
            style={{ width: `${rate}%` }}
          />
        </div>
        <span className="font-semibold text-surface-700 dark:text-surface-300 w-8 text-right">
          {rate}%
        </span>
      </div>
    </div>
  );
};

// ─── Main Analytics Page ───────────────────────────────────────────────────
export default function AnalyticsPage() {
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useProjectStore((s) => s.projects);
  const activities = useActivityStore((s) => s.activities);

  const now = useMemo(() => new Date(), []);

  // ── 1. Completion rate & basic stats ─────────────────────────────────────
  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'inProgress').length;
    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done'
    ).length;
    const rate = total ? Math.round((done / total) * 100) : 0;

    // Compare with last week for trend
    const lastWeek = subDays(now, 7);
    const doneThisWeek = tasks.filter(
      (t) => t.completedAt && new Date(t.completedAt) >= lastWeek
    ).length;
    const donePrevWeek = tasks.filter(
      (t) =>
        t.completedAt &&
        new Date(t.completedAt) >= subDays(now, 14) &&
        new Date(t.completedAt) < lastWeek
    ).length;
    const trend = donePrevWeek
      ? Math.round(((doneThisWeek - donePrevWeek) / donePrevWeek) * 100)
      : doneThisWeek > 0
        ? 100
        : 0;

    return { total, done, inProgress, overdue, rate, trend, doneThisWeek };
  }, [tasks, now]);

  // ── 2. Weekly completed tasks (last 7 days) ──────────────────────────────
  const weeklyData = useMemo(() => {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return days.map((day) => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);
      const dayStr = format(day, 'EEE');

      const completed = tasks.filter((t) => {
        if (!t.completedAt) return false;
        const d = new Date(t.completedAt);
        return d >= dayStart && d <= dayEnd;
      }).length;

      const created = tasks.filter((t) => {
        const d = new Date(t.createdAt);
        return d >= dayStart && d <= dayEnd;
      }).length;

      return { day: dayStr, completed, created, fullDate: format(day, 'MMM d') };
    });
  }, [tasks, now]);

  // ── 3. Monthly productivity (last 6 months) ──────────────────────────────
  const monthlyData = useMemo(() => {
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59);

      const completed = tasks.filter((t) => {
        if (!t.completedAt) return false;
        const d = new Date(t.completedAt);
        return d >= monthStart && d <= monthEnd;
      }).length;

      const created = tasks.filter((t) => {
        const d = new Date(t.createdAt);
        return d >= monthStart && d <= monthEnd;
      }).length;

      data.push({
        month: format(monthDate, 'MMM'),
        completed,
        created,
        year: monthDate.getFullYear(),
      });
    }
    return data;
  }, [tasks, now]);

  // ── 4. Task status distribution ──────────────────────────────────────────
  const statusData = useMemo(() => {
    const counts = { todo: 0, inProgress: 0, review: 0, done: 0 };
    for (let i = 0; i < tasks.length; i++) {
      counts[tasks[i].status] = (counts[tasks[i].status] || 0) + 1;
    }
    return [
      { name: 'To Do', value: counts.todo, fill: STATUS_FILLS.todo },
      { name: 'In Progress', value: counts.inProgress, fill: STATUS_FILLS.inProgress },
      { name: 'Review', value: counts.review, fill: STATUS_FILLS.review },
      { name: 'Done', value: counts.done, fill: STATUS_FILLS.done },
    ];
  }, [tasks]);

  // ── 5. Priority distribution ─────────────────────────────────────────────
  const priorityData = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0, urgent: 0 };
    for (let i = 0; i < tasks.length; i++) {
      counts[tasks[i].priority] = (counts[tasks[i].priority] || 0) + 1;
    }
    return Object.entries(counts).map(([key, value]) => ({
      name: TASK_PRIORITY_LABELS[key] || key,
      value,
      fill: PRIORITY_FILLS[key],
    }));
  }, [tasks]);

  // ── 6. Project performance overview ──────────────────────────────────────
  const projectPerformance = useMemo(() => {
    return projects
      .map((project) => {
        const projectTasks = tasks.filter((t) => t.projectId === project.id);
        return { project, tasks: projectTasks };
      })
      .filter((p) => p.tasks.length > 0)
      .sort((a, b) => {
        const rateA = a.tasks.filter((t) => t.status === 'done').length / a.tasks.length;
        const rateB = b.tasks.filter((t) => t.status === 'done').length / b.tasks.length;
        return rateA - rateB; // worst first
      });
  }, [projects, tasks]);

  // ── 7. Activity trend (last 7 days) ──────────────────────────────────────
  const activityTrend = useMemo(() => {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return days.map((day) => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);
      const dayStr = format(day, 'EEE');

      const count = activities.filter((a) => {
        const d = new Date(a.createdAt);
        return d >= dayStart && d <= dayEnd;
      }).length;

      return { day: dayStr, activities: count };
    });
  }, [activities, now]);

  // ── 8. Completion rate over time (cumulative) ────────────────────────────
  const completionTrend = useMemo(() => {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    let cumulative = 0;
    return days.map((day) => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);

      const completedToday = tasks.filter((t) => {
        if (!t.completedAt) return false;
        const d = new Date(t.completedAt);
        return d >= dayStart && d <= dayEnd;
      }).length;

      cumulative += completedToday;
      return { day: format(day, 'EEE'), completed: cumulative };
    });
  }, [tasks, now]);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
          <BarChart3 size={24} className="text-primary-500" />
          Analytics
        </h1>
        <p className="text-surface-500 text-sm mt-0.5">
          Track your productivity and project performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CheckCircle2}
          label="Completion Rate"
          value={`${stats.rate}%`}
          sub={`${stats.done} of ${stats.total} tasks done`}
          trend={stats.trend}
          trendUp={stats.trend >= 0}
          color="bg-green-500"
        />
        <StatCard
          icon={ListTodo}
          label="Total Tasks"
          value={stats.total}
          sub={`${stats.done} completed`}
          color="bg-blue-500"
        />
        <StatCard
          icon={Clock}
          label="In Progress"
          value={stats.inProgress}
          sub="Currently active"
          color="bg-yellow-500"
        />
        <StatCard
          icon={AlertTriangle}
          label="Overdue"
          value={stats.overdue}
          sub="Past due date"
          trend={stats.total ? Math.round((stats.overdue / stats.total) * 100) : 0}
          trendUp={false}
          color="bg-red-500"
        />
      </div>

      {/* Charts Row 1: Weekly + Monthly */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Weekly Completed Tasks"
          subtitle="Tasks completed per day this week"
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar
                dataKey="created"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                name="Created"
                maxBarSize={40}
              />
              <Bar
                dataKey="completed"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
                name="Completed"
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Monthly Productivity"
          subtitle="Tasks created vs completed over the last 6 months"
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar
                dataKey="created"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                name="Created"
                maxBarSize={40}
              />
              <Bar
                dataKey="completed"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
                name="Completed"
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2: Status Distribution + Priority Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Task Status Distribution"
          subtitle="Current breakdown of all tasks by status"
        >
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {statusData.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center gap-1.5 text-xs text-surface-600 dark:text-surface-400"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: s.fill }}
                  />
                  {s.name}
                  <span className="font-medium text-surface-800 dark:text-surface-200">
                    ({s.value})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Priority Distribution"
          subtitle="Tasks grouped by priority level"
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={priorityData} layout="vertical" barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={60}
              />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={32}>
                {priorityData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 3: Completion Trend + Activity Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Completion Trend"
          subtitle="Cumulative tasks completed this week"
        >
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={completionTrend}>
              <defs>
                <linearGradient id="completionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="completed"
                stroke="#22c55e"
                strokeWidth={2}
                fill="url(#completionGradient)"
                name="Completed"
                dot={{ fill: '#22c55e', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Activity Trend"
          subtitle="Team activities logged per day this week"
        >
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={activityTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="activities"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', r: 3 }}
                activeDot={{ r: 5 }}
                name="Activities"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Project Performance Overview */}
      <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
              <FolderKanban size={18} className="text-primary-500" />
              Project Performance Overview
            </h3>
            <p className="text-xs text-surface-500 mt-0.5">
              Completion rate per project, sorted by performance
            </p>
          </div>
        </div>

        {/* Header row */}
        <div className="flex items-center gap-3 py-2 px-1 text-xs font-semibold uppercase tracking-wider text-surface-400 border-b border-surface-200 dark:border-surface-700 mb-1">
          <div className="w-3 flex-shrink-0" />
          <div className="flex-1">Project</div>
          <div className="flex items-center gap-3">
            <span className="w-16 text-center">Overdue</span>
            <span className="w-20 text-center">Progress</span>
            <span className="w-8 text-right">Rate</span>
          </div>
        </div>

        {projectPerformance.length > 0 ? (
          projectPerformance.map(({ project, tasks: projectTasks }) => (
            <ProjectRow key={project.id} project={project} tasks={projectTasks} />
          ))
        ) : (
          <p className="text-sm text-surface-400 text-center py-6">
            No projects with tasks yet. Create tasks to see performance data.
          </p>
        )}
      </div>
    </div>
  );
}