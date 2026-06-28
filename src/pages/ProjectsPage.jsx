import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Star, Archive, MoreVertical, Trash2, Edit } from 'lucide-react';
import { useProjectStore } from '../stores/useProjectStore';
import { useTaskStore } from '../stores/useTaskStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { PROJECT_COLORS } from '../utils/constants';
import { formatDate } from '../utils/dateUtils';
import { cn } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function ProjectsPage() {
  const projects = useProjectStore((s) => s.projects);
  const archivedProjects = useProjectStore((s) => s.archivedProjects);
  const createProject = useProjectStore((s) => s.createProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const archiveProject = useProjectStore((s) => s.archiveProject);
  const toggleFavorite = useProjectStore((s) => s.toggleFavorite);
  const undoDelete = useProjectStore((s) => s.undoDelete);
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
    if (filter === 'favorites') result = result.filter((p) => useProjectStore.getState().favoriteIds.includes(p.id));
    if (sort === 'newest') result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sort === 'oldest') result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [projects, debouncedSearch, filter, sort]);

  const openCreate = () => {
    setEditingProject(null);
    setForm({ name: '', description: '', color: '#3b82f6', deadline: '' });
    setShowModal(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setForm({ name: project.name, description: project.description, color: project.color, deadline: project.deadline || '' });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return toast.error('Project name is required');
    if (editingProject) {
      updateProject(editingProject.id, form);
      toast.success('Project updated');
    } else {
      createProject({ ...form, createdBy: user?.id });
      toast.success('Project created');
    }
    setShowModal(false);
  };

  const handleDelete = useCallback((id) => {
    deleteProject(id);
    toast.success('Project deleted', {
      duration: 5000,
      action: { label: 'Undo', onClick: () => { undoDelete() && toast.success('Restored'); } },
    });
  }, [deleteProject, undoDelete]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Projects</h1>
          <p className="text-surface-500">{projects.length} active projects</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} /> New Project</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-3 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm">
          <option value="all">All Projects</option>
          <option value="favorites">Favorites</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
        </select>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState title="No projects found" description="Create your first project to get started" action={<Button onClick={openCreate}><Plus size={18} /> New Project</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const projectTasks = tasks.filter((t) => t.projectId === project.id);
            const done = projectTasks.filter((t) => t.status === 'done').length;
            const progress = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0;
            const isFavorite = useProjectStore.getState().favoriteIds.includes(project.id);

            return (
              <div key={project.id} className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 hover:shadow-md transition-shadow group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: project.color }} />
                    <Link to={`/projects/${project.id}`} className="font-semibold text-surface-900 dark:text-white hover:text-primary-600">{project.name}</Link>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => toggleFavorite(project.id)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800">
                      <Star size={14} className={cn(isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-surface-400')} />
                    </button>
                    <button onClick={() => openEdit(project)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800">
                      <Edit size={14} className="text-surface-400" />
                    </button>
                    <button onClick={() => handleDelete(project.id)} className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800">
                      <Trash2 size={14} className="text-surface-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-surface-500 line-clamp-2 mb-4">{project.description}</p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-surface-500">{done}/{projectTasks.length} tasks</span>
                    <span className="text-surface-500">{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                {project.deadline && (
                  <p className="text-xs text-surface-400 mt-3">Due {formatDate(project.deadline)}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingProject ? 'Edit Project' : 'New Project'}>
        <div className="space-y-4">
          <Input label="Project Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter project name" />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your project" />
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Color</label>
            <div className="flex gap-2 flex-wrap">
              {PROJECT_COLORS.map((c) => (
                <button key={c} onClick={() => setForm({ ...form, color: c })} className={cn('w-8 h-8 rounded-full transition-transform', form.color === c ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : '')} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} className="flex-1">{editingProject ? 'Update' : 'Create'}</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
