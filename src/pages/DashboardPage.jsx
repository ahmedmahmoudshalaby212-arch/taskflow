import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, CheckCircle2, Clock, AlertTriangle, TrendingUp, ArrowRight } from 'lucide-react';
import { useProjectStore } from '../stores/useProjectStore';
import { useTaskStore } from '../stores/useTaskStore';
import { useActivityStore } from '../stores/useActivityStore';
import { formatDate, formatRelative } from '../utils/dateUtils';
import { cn } from '../utils/helpers';

const StatCard = ({ icon: Icon, label, value, color, trend }) => (
  <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
    <div className="flex items-center justify-between">
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color)}>
        <Icon size={20} className="text-white" />
      </div>
      {trend && <span className="text-xs font-medium text-green-600 flex items-center gap-0.5"><TrendingUp size={12} />{trend}</span>}
    </div>
    <p className="mt-3 text-2xl font-bold text-surface-900 dark:text-white">{value}</p>
    <p className="text-sm text-surface-500">{label}</p>
  </div>
);

export default function DashboardPage() {
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const activities = useActivityStore((s) => s.activities);

  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'done').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'inProgress').length;
    const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;
    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    return { totalTasks, completedTasks, inProgressTasks, overdueTasks, completionRate, totalProjects: projects.length };
  }, [tasks, projects]);

  const upcomingDeadlines = useMemo(() => {
    const now = new Date();
    const soon = new Date(now.getTime() + 7 * 86400000);
    return tasks
      .filter((t) => t.dueDate && t.status !== 'done' && new Date(t.dueDate) <= soon && new Date(t.dueDate) >= now)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const recentActivities = activities.slice(0, 5);
  const recentProjects = projects.slice(0, 4);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Dashboard</h1>
        <p className="text-surface-500">Welcome back! Here's your overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} label="Total Projects" value={stats.totalProjects} color="bg-blue-500" />
        <StatCard icon={CheckCircle2} label="Completed Tasks" value={stats.completedTasks} color="bg-green-500" trend={`${stats.completionRate}%`} />
        <StatCard icon={Clock} label="In Progress" value={stats.inProgressTasks} color="bg-yellow-500" />
        <StatCard icon={AlertTriangle} label="Overdue" value={stats.overdueTasks} color="bg-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-surface-900 dark:text-white">Recent Projects</h2>
            <Link to="/projects" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>
          <div className="space-y-3">
            {recentProjects.map((project) => {
              const projectTasks = tasks.filter((t) => t.projectId === project.id);
              const done = projectTasks.filter((t) => t.status === 'done').length;
              const progress = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0;
              return (
                <Link key={project.id} to={`/projects/${project.id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">{project.name}</p>
                    <p className="text-xs text-surface-500">{projectTasks.length} tasks</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-xs text-surface-500">{progress}%</span>
                  </div>
                </Link>
              );
            })}
            {recentProjects.length === 0 && <p className="text-sm text-surface-400 text-center py-4">No projects yet</p>}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
          <h2 className="font-semibold text-surface-900 dark:text-white mb-4">Upcoming Deadlines</h2>
          <div className="space-y-3">
            {upcomingDeadlines.map((task) => (
              <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-surface-50 dark:bg-surface-800">
                <div className={cn('w-2 h-2 rounded-full', task.priority === 'urgent' ? 'bg-red-500' : task.priority === 'high' ? 'bg-orange-500' : 'bg-blue-500')} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">{task.title}</p>
                  <p className="text-xs text-surface-500">{formatDate(task.dueDate, 'MMM d')}</p>
                </div>
              </div>
            ))}
            {upcomingDeadlines.length === 0 && <p className="text-sm text-surface-400 text-center py-4">No upcoming deadlines</p>}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-surface-900 dark:text-white">Recent Activity</h2>
          <Link to="/activity" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">View all <ArrowRight size={14} /></Link>
        </div>
        <div className="space-y-3">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-center gap-3 text-sm">
              <div className="w-2 h-2 rounded-full bg-primary-500" />
              <span className="text-surface-700 dark:text-surface-300 flex-1">
                <span className="font-medium">{activity.entityName}</span>
                {' - '}
                <span className="text-surface-500">{activity.type.replace(/_/g, ' ').toLowerCase()}</span>
              </span>
              <span className="text-xs text-surface-400">{formatRelative(activity.createdAt)}</span>
            </div>
          ))}
          {recentActivities.length === 0 && <p className="text-sm text-surface-400 text-center py-4">No recent activity</p>}
        </div>
      </div>
    </div>
  );
}
