import { useState, useMemo, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, Star, Trash2, Edit } from 'lucide-react';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Textarea } from '@/shared/components/ui/Input';
import { Modal } from '@/shared/components/ui/Modal';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { PROJECT_COLORS } from '@/shared/config/constants';
import { formatDate } from '@/shared/utils/dateUtils';
import { cn } from '@/shared/utils/helpers';
import { PageTransition, StaggerContainer, StaggerItem, FadeIn, HoverScale } from '@/shared/components/ui/Animated';
import { CardSkeleton } from '@/shared/components/ui/Skeleton';
import toast from 'react-hot-toast';

// ─── Memoized ProjectCard ──────────────────────────────────────────────────
const ProjectCard = memo(({ project, tasks, isFavorite, onToggleFavorite, onEdit, onDelete }) => {
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const done = projectTasks.filter((t) => t.status === 'done').length;
  const progress = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0;

  const handleFavorite = useCallback(() => onToggleFavorite(project.id), [project.id, onToggleFavorite]);
  const handleEdit = useCallback(() => onEdit(project), [project, onEdit]);
  const handleDelete = useCallback(() => onDelete(project.id), [project.id, onDelete]);

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 8px 25px rgba(0,0,0,0.08)' }}
      transition={{ duration: 0.2 }}
      className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 transition-shadow group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-4 h-4 rounded flex-shrink-0" style={{ backgroundColor: project.color }} />
          <Link
            to={`/projects/${project.id}`}
            className="font-semibold text-surface-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors truncate"
          >
            {project.name}
          </Link>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={handleFavorite} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800">
            <Star size={14} className={cn(isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-surface-400')} />
          </button>
          <button onClick={handleEdit} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800">
            <Edit size={14} className="text-surface-400" />
          </button>
          <button onClick={handleDelete} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800">
            <Trash2 size={14} className="text-surface-400 hover:text-red-500 transition-colors" />
          </button>
        </div>
      </div>
      <p className="text-sm text-surface-500 line-clamp-2 mb-4 min-h-[2.5rem]">{project.description || 'No description'}</p>
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-surface-500">{done}/{projectTasks.length} tasks</span>
          <span className="text-surface-500">{progress}%</span>
        </div>
        <div className="w-full h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>
      {project.deadline && (
        <p className="text-xs text-surface-400 mt-3">Due {formatDate(project.deadline)}</p>
      )}
    </motion.div>
  );
});

ProjectCard.displayName = 'ProjectCard';

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function ProjectsPage() {
  const projects = useProjectStore((s) => s.projects);
  const createProject = useProjectStore((s) => s.createProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const toggleFavorite = useProjectStore((s) => s.toggleFavorite);
  const undoDelete = useProjectStore((s) => s.undoDelete);
  const favoriteIds = useProjectStore((s) => s.favoriteIds);
  const tasks = useTaskStore((s) => s.tasks);
  const user = useAuthStore((s) => s.user);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', color: '#3b82f6', deadline: '' });

  const debouncedSearch = useDebounce(search);

  const filteredProjects = useMemo(() => {
    let result = [...projects];
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (filter === 'favorites') result = result.filter((p) => favoriteIds.includes(p.id));
    if (sort === 'newest') result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sort === 'oldest') result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [projects, debouncedSearch, filter, sort, favoriteIds]);

  const openCreate = useCallback(() => {
    setEditingProject(null);
    setForm({ name: '', description: '', color: '#3b82f6', deadline: '' });
    setShowModal(true);
  }, []);

  const openEdit = useCallback((project) => {
    setEditingProject(project);
    setForm({ name: project.name, description: project.description, color: project.color, deadline: project.deadline || '' });
    setShowModal(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!form.name.trim()) return toast.error('Project name is required');
    if (editingProject) {
      updateProject(editingProject.id, form);
      toast.success('Project updated');
    } else {
      createProject({ ...form, createdBy: user?.id });
      toast.success('Project created');
    }
    setShowModal(false);
  }, [form, editingProject, user, createProject, updateProject]);

  const handleDelete = useCallback((id) => {
    deleteProject(id);
    toast.success('Project deleted', {
      duration: 5000,
      action: { label: 'Undo', onClick: () => { undoDelete() && toast.success('Restored'); } },
    });
  }, [deleteProject, undoDelete]);

  const handleToggleFavorite = useCallback((id) => toggleFavorite(id), [toggleFavorite]);
  const handleCloseModal = useCallback(() => setShowModal(false), []);

  return (
    <PageTransition className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Projects</h1>
          <p className="text-surface-500 text-sm mt-0.5">{projects.length} active project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} /> New Project</Button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm text-surface-900 dark:text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm text-surface-700 dark:text-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        >
          <option value="all">All Projects</option>
          <option value="favorites">Favorites</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm text-surface-700 dark:text-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
        </select>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={search || filter !== 'all' ? undefined : undefined}
          title={search || filter !== 'all' ? 'No projects found' : 'No projects yet'}
          description={search || filter !== 'all' ? 'Try adjusting your search or filters.' : 'Create your first project to get started managing tasks.'}
          action={
            search || filter !== 'all' ? (
              <Button variant="secondary" size="sm" onClick={() => { setSearch(''); setFilter('all'); }}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={openCreate}><Plus size={18} /> New Project</Button>
            )
          }
        />
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => (
            <StaggerItem key={project.id}>
              <ProjectCard
                project={project}
                tasks={tasks}
                isFavorite={favoriteIds.includes(project.id)}
                onToggleFavorite={handleToggleFavorite}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}

      {/* Create/Edit Modal */}
      <Modal open={showModal} onClose={handleCloseModal} title={editingProject ? 'Edit Project' : 'New Project'}>
        <div className="space-y-4">
          <Input label="Project Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter project name" />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your project" />
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Color</label>
            <div className="flex gap-2 flex-wrap">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={cn('w-8 h-8 rounded-full transition-all duration-150', form.color === c ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-110')}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} className="flex-1">{editingProject ? 'Update' : 'Create'}</Button>
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
}