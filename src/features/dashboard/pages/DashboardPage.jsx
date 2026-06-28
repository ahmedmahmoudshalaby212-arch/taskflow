import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  ListTodo,
  Activity,
  CalendarDays,
} from 'lucide-react';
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
} from 'recharts';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useActivityStore } from '@/features/activity/store/useActivityStore';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { formatDate, formatRelative, startOfWeek, endOfWeek, eachDayOfInterval, startOfDay, endOfDay, format, subDays } from '@/shared/utils/dateUtils';
import { cn } from '@/shared/utils/helpers';
import { PageTransition, StaggerContainer, StaggerItem, FadeIn } from '@/shared/components/ui/Animated';
import { StatCard } from '@/features/dashboard/components/StatCard';

// ─── Custom chart tooltip ──────────────────────────────────────────────────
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

// ─── Chart card wrapper ────────────────────────────────────────────────────
const ChartCard = ({ title, subtitle, linkTo, children }) => (
  <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="font-semibold text-surface-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-xs text-surface-500 mt-0.5">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-0.5">
          Details <ArrowRight size={12} />
        </Link>
      )}
    </div>
    {children}
  </div>
);

// ─── Project progress row ──────────────────────────────────────────────────
const ProjectRow = ({ project, projectTasks, idx }) => {
  const done = projectTasks.filter((t) => t.status === 'done').length;
  const progress = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
    >
      <Link
        to={`/projects/${project.id}`}
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors group"
      >
        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {project.name}
          </p>
          <p className="text-xs text-surface-500">{projectTasks.length} tasks</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-16 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, delay: idx * 0.05 }}
            />
          </div>
          <span className="text-xs text-surface-500 w-8 text-right">{progress}%</span>
        </div>
      </Link>
    </motion.div>
  );
};

// ─── Status chip ───────────────────────────────────────────────────────────
const statusColors = {
  todo: 'bg-surface-500',
  inProgress: 'bg-blue-500',
  review: 'bg-yellow-500',
  done: 'bg-green-500',
};
const STATUS_FILLS = { todo: '#94a3b8', inProgress: '#3b82f6', review: '#f59e0b', done: '#22c55e' };

// ─── MAIN DASHBOARD ────────────────────────────────────────────────────────
export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const activities = useActivityStore((s) => s.activities);

  const now = useMemo(() => new Date(), []);

  const greeting = useMemo(() => {
    const hour = now.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, [now]);

  // ── Stats ──────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'inProgress').length;
    const overdue = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').length;
    const rate = total ? Math.round((done / total) * 100) : 0;

    // Week-over-week trend
    const lastWeek = subDays(now, 7);
    const doneThisWeek = tasks.filter((t) => t.completedAt && new Date(t.completedAt) >= lastWeek).length;
    const donePrevWeek = tasks.filter((t) => t.completedAt && new Date(t.completedAt) >= subDays(now, 14) && new Date(t.completedAt) < lastWeek).length;
    const trend = donePrevWeek ? Math.round(((doneThisWeek - donePrevWeek) / donePrevWeek) * 100) : doneThisWeek > 0 ? 100 : 0;

    return { total, done, inProgress, overdue, rate, trend, totalProjects: projects.length };
  }, [tasks, projects, now]);

  // ── Weekly chart ────────────────────────────────────────────────────────
  const weeklyData = useMemo(() => {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: weekStart, end: weekEnd }).map((day) => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);
      const completed = tasks.filter((t) => t.completedAt && new Date(t.completedAt) >= dayStart && new Date(t.completedAt) <= dayEnd).length;
      const created = tasks.filter((t) => new Date(t.createdAt) >= dayStart && new Date(t.createdAt) <= dayEnd).length;
      return { day: format(day, 'EEE'), completed, created };
    });
  }, [tasks, now]);

  // ── Status distribution ─────────────────────────────────────────────────
  const statusData = useMemo(() => {
    const counts = { todo: 0, inProgress: 0, review: 0, done: 0 };
    for (let i = 0; i < tasks.length; i++) counts[tasks[i].status]++;
    return [
      { name: 'To Do', value: counts.todo, fill: STATUS_FILLS.todo },
      { name: 'In Progress', value: counts.inProgress, fill: STATUS_FILLS.inProgress },
      { name: 'Review', value: counts.review, fill: STATUS_FILLS.review },
      { name: 'Done', value: counts.done, fill: STATUS_FILLS.done },
    ];
  }, [tasks]);

  // ── Upcoming deadlines ──────────────────────────────────────────────────
  const upcomingDeadlines = useMemo(() => {
    const soon = new Date(now.getTime() + 7 * 86400000);
    return tasks
      .filter((t) => t.dueDate && t.status !== 'done' && new Date(t.dueDate) <= soon && new Date(t.dueDate) >= now)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks, now]);

  // ── Derived slices ──────────────────────────────────────────────────────
  const recentActivities = activities.slice(0, 5);
  const recentProjects = projects.slice(0, 4);

  return (
    <PageTransition className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-surface-900 dark:text-white">
              {greeting}, {user?.name?.split(' ')[0] || 'there'}
            </h1>
          </div>
          <p className="text-surface-500 text-sm">
            {stats.done} of {stats.total} tasks completed ({stats.rate}%) &middot; {stats.totalProjects} active project{stats.totalProjects !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StaggerItem>
          <StatCard icon={FolderKanban} label="Total Projects" value={stats.totalProjects} color="bg-blue-500" />
        </StaggerItem>
        <StaggerItem>
          <StatCard icon={CheckCircle2} label="Completed Tasks" value={stats.done} color="bg-green-500" trend={stats.trend} />
        </StaggerItem>
        <StaggerItem>
          <StatCard icon={Clock} label="In Progress" value={stats.inProgress} color="bg-yellow-500" />
        </StaggerItem>
        <StaggerItem>
          <StatCard icon={AlertTriangle} label="Overdue" value={stats.overdue} color="bg-red-500" trend={stats.total ? -Math.round((stats.overdue / stats.total) * 100) : 0} />
        </StaggerItem>
      </StaggerContainer>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        <FadeIn>
          <ChartCard
            title="Weekly Activity"
            subtitle="Tasks created vs completed this week"
            linkTo="/analytics"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="created" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Created" maxBarSize={32} />
                <Bar dataKey="completed" fill="#22c55e" radius={[3, 3, 0, 0]} name="Completed" maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </FadeIn>

        {/* Status Distribution */}
        <FadeIn delay={0.1}>
          <ChartCard
            title="Task Status"
            subtitle="Distribution of all tasks by status"
            linkTo="/analytics"
          >
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-1">
                {statusData.map((s) => (
                  <div key={s.name} className="flex items-center gap-1.5 text-xs text-surface-500">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.fill }} />
                    {s.name}
                    <span className="font-medium text-surface-700 dark:text-surface-300">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>
        </FadeIn>
      </div>

      {/* Recent Projects + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <FadeIn>
          <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                  <FolderKanban size={16} className="text-primary-500" />
                  Recent Projects
                </h2>
                <p className="text-xs text-surface-500 mt-0.5">Progress overview</p>
              </div>
              <Link to="/projects" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 font-medium">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-1">
              {recentProjects.length > 0 ? (
                recentProjects.map((project, idx) => {
                  const projectTasks = tasks.filter((t) => t.projectId === project.id);
                  return <ProjectRow key={project.id} project={project} projectTasks={projectTasks} idx={idx} />;
                })
              ) : (
                <div className="text-sm text-surface-400 text-center py-8 flex flex-col items-center gap-2">
                  <FolderKanban size={32} className="text-surface-300" />
                  <p>No projects yet. Create your first project!</p>
                  <Link to="/projects" className="text-primary-600 hover:text-primary-700 font-medium text-xs">
                    Go to Projects
                  </Link>
                </div>
              )}
            </div>
          </div>
        </FadeIn>

        {/* Upcoming Deadlines */}
        <FadeIn delay={0.1}>
          <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                  <CalendarDays size={16} className="text-primary-500" />
                  Upcoming Deadlines
                </h2>
                <p className="text-xs text-surface-500 mt-0.5">Next 7 days</p>
              </div>
            </div>
            <div className="space-y-2">
              {upcomingDeadlines.length > 0 ? (
                upcomingDeadlines.map((task, idx) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-surface-50 dark:bg-surface-800/50"
                  >
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0', task.priority === 'urgent' ? 'bg-red-500' : task.priority === 'high' ? 'bg-orange-500' : 'bg-blue-500')} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">{task.title}</p>
                      <p className="text-xs text-surface-500">{formatDate(task.dueDate, 'EEE, MMM d')}</p>
                    </div>
                    <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', task.priority === 'urgent' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : task.priority === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' : 'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-400')}>
                      {task.priority}
                    </span>
                  </motion.div>
                ))
              ) : (
                <div className="text-sm text-surface-400 text-center py-8 flex flex-col items-center gap-2">
                  <CalendarDays size={32} className="text-surface-300" />
                  <p>No upcoming deadlines. You're on track!</p>
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Recent Activity */}
      <FadeIn delay={0.2}>
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                <Activity size={16} className="text-primary-500" />
                Recent Activity
              </h2>
              <p className="text-xs text-surface-500 mt-0.5">Latest team actions</p>
            </div>
            <Link to="/activity" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 font-medium">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-1">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, idx) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="flex items-center gap-3 text-sm py-2 border-b border-surface-100 dark:border-surface-800 last:border-0"
                >
                  <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                  <span className="text-surface-700 dark:text-surface-300 flex-1 min-w-0">
                    <span className="font-medium">{activity.entityName}</span>
                    {' '}
                    <span className="text-surface-500">{activity.type.replace(/_/g, ' ').toLowerCase()}</span>
                  </span>
                  <span className="text-xs text-surface-400 flex-shrink-0">{formatRelative(activity.createdAt)}</span>
                </motion.div>
              ))
            ) : (
              <div className="text-sm text-surface-400 text-center py-8 flex flex-col items-center gap-2">
                <Activity size={32} className="text-surface-300" />
                <p>No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </FadeIn>
    </PageTransition>
  );
}