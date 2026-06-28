import { useState, useMemo, useCallback, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, LayoutGrid, Calendar, Activity, Star, Trash2 } from 'lucide-react';
import {
  DndContext,
  closestCorners,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useProjectStore } from '@/features/projects/store/useProjectStore';
import { useTaskStore } from '@/features/tasks/store/useTaskStore';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { COLUMNS, TASK_STATUS, PRIORITY_DOT_COLORS } from '@/shared/config/constants';
import { cn } from '@/shared/utils/helpers';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Textarea } from '@/shared/components/ui/Input';
import { Modal } from '@/shared/components/ui/Modal';
import { Select } from '@/shared/components/ui/Select';
import { Badge } from '@/shared/components/ui/Badge';
import { Tabs } from '@/shared/components/ui/Tabs';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { formatDate } from '@/shared/utils/dateUtils';
import toast from 'react-hot-toast';

// ─── Memoized KanbanCard ───────────────────────────────────────────────────
const KanbanCard = memo(({ task, onClick }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleClick = useCallback(
    (e) => {
      e.stopPropagation();
      onClick(task);
    },
    [task, onClick]
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={handleClick}
      className="bg-white dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 p-3 cursor-pointer hover:shadow-md transition-shadow touch-none"
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={cn('w-2 h-2 rounded-full', PRIORITY_DOT_COLORS[task.priority])} />
        <span className="text-sm font-medium text-surface-900 dark:text-surface-100 line-clamp-1">
          {task.title}
        </span>
      </div>
      {task.description && (
        <p className="text-xs text-surface-500 line-clamp-2 mb-2">{task.description}</p>
      )}
      <div className="flex items-center gap-2">
        <Badge
          variant={
            task.priority === 'urgent'
              ? 'danger'
              : task.priority === 'high'
                ? 'warning'
                : 'default'
          }
        >
          {task.priority}
        </Badge>
        {task.dueDate && (
          <span className="text-xs text-surface-400">{formatDate(task.dueDate, 'MMM d')}</span>
        )}
      </div>
    </div>
  );
});

KanbanCard.displayName = 'KanbanCard';

// ─── Memoized KanbanColumn ─────────────────────────────────────────────────
const KanbanColumn = memo(({ column, tasks, onAddTask, onTaskClick }) => {
  const handleAdd = useCallback(() => onAddTask(column.id), [column.id, onAddTask]);

  return (
    <div className="flex flex-col min-w-[280px] max-w-[320px] flex-1">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className={cn('w-2.5 h-2.5 rounded-full', column.color)} />
          <span className="text-sm font-semibold text-surface-700 dark:text-surface-300">
            {column.label}
          </span>
          <span className="text-xs text-surface-400 bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={handleAdd}
          className="p-1 rounded hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-400 hover:text-surface-600"
        >
          <Plus size={16} />
        </button>
      </div>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2 flex-1 overflow-y-auto scrollbar-thin p-1">
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} onClick={onTaskClick} />
          ))}
          {tasks.length === 0 && (
            <div className="py-8 text-center text-xs text-surface-400 border-2 border-dashed border-surface-200 dark:border-surface-700 rounded-lg">
              No tasks
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
});

KanbanColumn.displayName = 'KanbanColumn';

// ─── Memoized DragOverlay content ──────────────────────────────────────────
const DragOverlayContent = memo(({ task }) => {
  if (!task) return null;
  return (
    <div className="bg-white dark:bg-surface-800 rounded-lg border border-primary-300 dark:border-primary-700 p-3 shadow-xl rotate-2">
      <div className="flex items-center gap-2">
        <div className={cn('w-2 h-2 rounded-full', PRIORITY_DOT_COLORS[task.priority])} />
        <span className="text-sm font-medium">{task.title}</span>
      </div>
    </div>
  );
});

DragOverlayContent.displayName = 'DragOverlayContent';

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Optimized selectors: select only what's needed
  const project = useProjectStore(
    useCallback((s) => s.projects.find((p) => p.id === id), [id])
  );
  const tasks = useTaskStore(
    useCallback((s) => s.tasks.filter((t) => t.projectId === id), [id])
  );
  const createTask = useTaskStore((s) => s.createTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const moveTask = useTaskStore((s) => s.moveTask);
  const toggleFavorite = useProjectStore((s) => s.toggleFavorite);
  const favoriteIds = useProjectStore((s) => s.favoriteIds);
  const user = useAuthStore((s) => s.user);

  const [activeTab, setActiveTab] = useState('board');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    status: 'todo',
  });
  const [activeId, setActiveId] = useState(null);

  // Optimized sensors with stable config
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  // Memoized tasks grouped by column
  const tasksByColumn = useMemo(() => {
    const grouped = {};
    for (let i = 0; i < COLUMNS.length; i++) {
      const col = COLUMNS[i];
      grouped[col.id] = tasks
        .filter((t) => t.status === col.id)
        .sort((a, b) => a.order - b.order);
    }
    return grouped;
  }, [tasks]);

  // Stable drag handlers
  const handleDragStart = useCallback((event) => {
    setActiveId(event.active.id);
  }, []);

  const handleDragEnd = useCallback(
    (event) => {
      setActiveId(null);
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const draggedTask = tasks.find((t) => t.id === active.id);
      if (!draggedTask) return;

      // Check if dropped on a column
      const overColumn = COLUMNS.find((c) => c.id === over.id);
      if (overColumn) {
        moveTask(active.id, overColumn.id, tasksByColumn[overColumn.id]?.length || 0);
        return;
      }

      // Dropped on another card
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) {
        moveTask(active.id, overTask.status, overTask.order);
      }
    },
    [tasks, moveTask, tasksByColumn]
  );

  const openAddTask = useCallback(
    (status) => {
      setEditingTask(null);
      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', status });
      setShowTaskModal(true);
    },
    []
  );

  const openEditTask = useCallback((task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate || '',
      status: task.status,
    });
    setSelectedTask(task);
    setShowTaskModal(true);
  }, []);

  const handleSaveTask = useCallback(() => {
    if (!taskForm.title.trim()) return toast.error('Task title is required');
    if (editingTask) {
      updateTask(editingTask.id, taskForm);
      toast.success('Task updated');
    } else {
      createTask({ ...taskForm, projectId: id, userId: user?.id });
      toast.success('Task created');
    }
    setShowTaskModal(false);
    setSelectedTask(null);
  }, [taskForm, editingTask, id, user, createTask, updateTask]);

  const handleDeleteTask = useCallback(
    (taskId) => {
      deleteTask(taskId);
      setShowTaskModal(false);
      setSelectedTask(null);
      toast.success('Task deleted');
    },
    [deleteTask]
  );

  const handleCloseModal = useCallback(() => {
    setShowTaskModal(false);
    setSelectedTask(null);
  }, []);

  const handleBack = useCallback(() => navigate('/projects'), [navigate]);

  // Memoized active task for drag overlay
  const activeTask = useMemo(
    () => (activeId ? tasks.find((t) => t.id === activeId) : null),
    [activeId, tasks]
  );

  if (!project) {
    return (
      <div className="p-6">
        <EmptyState
          title="Project not found"
          description="This project may have been deleted"
          action={
            <Button onClick={handleBack}>Back to Projects</Button>
          }
        />
      </div>
    );
  }

  const isFavorite = favoriteIds.includes(project.id);
  const tabs = [
    { id: 'board', label: 'Board', icon: <LayoutGrid size={16} /> },
    { id: 'calendar', label: 'Calendar', icon: <Calendar size={16} /> },
    { id: 'activity', label: 'Activity', icon: <Activity size={16} /> },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"
          >
            <ArrowLeft size={20} className="text-surface-500" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: project.color }} />
              <h1 className="text-xl font-bold text-surface-900 dark:text-white">
                {project.name}
              </h1>
              <button onClick={() => toggleFavorite(project.id)}>
                <Star
                  size={18}
                  className={cn(
                    isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-surface-400'
                  )}
                />
              </button>
            </div>
            <p className="text-sm text-surface-500">{tasks.length} tasks</p>
          </div>
        </div>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* Kanban Board */}
      {activeTab === 'board' && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
            {COLUMNS.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn[column.id]}
                onAddTask={openAddTask}
                onTaskClick={openEditTask}
              />
            ))}
          </div>
          <DragOverlay>
            <DragOverlayContent task={activeTask} />
          </DragOverlay>
        </DndContext>
      )}

      {/* Calendar tab placeholder */}
      {activeTab === 'calendar' && (
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-8 text-center text-surface-500">
          <Calendar size={48} className="mx-auto mb-3 text-surface-300" />
          <p>Navigate to the global Calendar page for full calendar view</p>
        </div>
      )}

      {/* Activity tab placeholder */}
      {activeTab === 'activity' && (
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
          <p className="text-sm text-surface-500">Activity for this project will appear here.</p>
        </div>
      )}

      {/* Task Modal */}
      <Modal
        open={showTaskModal}
        onClose={handleCloseModal}
        title={editingTask ? 'Edit Task' : 'New Task'}
      >
        <div className="space-y-4">
          <Input
            label="Title"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            placeholder="Task title"
          />
          <Textarea
            label="Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            placeholder="Add description"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Status"
              value={taskForm.status}
              onChange={(v) => setTaskForm({ ...taskForm, status: v })}
              options={COLUMNS.map((c) => ({ value: c.id, label: c.label }))}
            />
            <Select
              label="Priority"
              value={taskForm.priority}
              onChange={(v) => setTaskForm({ ...taskForm, priority: v })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' },
              ]}
            />
          </div>
          <Input
            label="Due Date"
            type="date"
            value={taskForm.dueDate}
            onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
          />
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSaveTask} className="flex-1">
              {editingTask ? 'Update' : 'Create'}
            </Button>
            {editingTask && (
              <Button variant="danger" onClick={() => handleDeleteTask(editingTask.id)}>
                <Trash2 size={16} />
              </Button>
            )}
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}