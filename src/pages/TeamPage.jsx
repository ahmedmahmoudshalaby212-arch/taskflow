import { useState } from 'react';
import { Plus, Shield, User, Eye } from 'lucide-react';
import { useTeamStore } from '../stores/useTeamStore';
import { useTaskStore } from '../stores/useTaskStore';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { cn } from '../utils/helpers';
import toast from 'react-hot-toast';

const roleIcons = { admin: Shield, manager: User, member: User, viewer: Eye };
const roleColors = { admin: 'danger', manager: 'warning', member: 'primary', viewer: 'default' };

export default function TeamPage() {
  const members = useTeamStore((s) => s.members);
  const addMember = useTeamStore((s) => s.addMember);
  const removeMember = useTeamStore((s) => s.removeMember);
  const updateRole = useTeamStore((s) => s.updateRole);
  const tasks = useTaskStore((s) => s.tasks);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'member' });

  const handleAdd = () => {
    if (!form.name.trim() || !form.email.trim()) return toast.error('Name and email required');
    addMember(form);
    setShowModal(false);
    setForm({ name: '', email: '', role: 'member' });
    toast.success('Member added');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Team</h1>
          <p className="text-surface-500">{members.length} members</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={18} /> Add Member</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 text-center">
          <p className="text-2xl font-bold text-surface-900 dark:text-white">{members.length}</p>
          <p className="text-sm text-surface-500">Total Members</p>
        </div>
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 text-center">
          <p className="text-2xl font-bold text-green-600">{tasks.filter((t) => t.status === 'done').length}</p>
          <p className="text-sm text-surface-500">Tasks Completed</p>
        </div>
        <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5 text-center">
          <p className="text-2xl font-bold text-blue-600">{tasks.filter((t) => t.status === 'inProgress').length}</p>
          <p className="text-sm text-surface-500">Active Tasks</p>
        </div>
      </div>

      {members.length === 0 ? (
        <EmptyState title="No team members" description="Add your first team member" action={<Button onClick={() => setShowModal(true)}><Plus size={18} /> Add Member</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => {
            const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
            const completed = memberTasks.filter((t) => t.status === 'done').length;
            const RoleIcon = roleIcons[member.role] || User;
            return (
              <div key={member.id} className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
                <div className="flex items-start gap-3">
                  <Avatar name={member.name} size="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-surface-900 dark:text-white truncate">{member.name}</p>
                    <p className="text-sm text-surface-500 truncate">{member.email}</p>
                    <Badge variant={roleColors[member.role]} className="mt-1">
                      <RoleIcon size={12} className="mr-1" />{member.role}
                    </Badge>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-surface-500">
                  <span>{memberTasks.length} tasks</span>
                  <span>{completed} done</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Select value={member.role} onChange={(v) => updateRole(member.id, v)} options={[{ value: 'admin', label: 'Admin' }, { value: 'manager', label: 'Manager' }, { value: 'member', label: 'Member' }, { value: 'viewer', label: 'Viewer' }]} className="text-xs" />
                  <Button variant="ghost" size="sm" onClick={() => { removeMember(member.id); toast.success('Removed'); }} className="text-red-500">Remove</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Team Member">
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Member name" />
          <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
          <Select label="Role" value={form.role} onChange={(v) => setForm({ ...form, role: v })} options={[{ value: 'admin', label: 'Admin' }, { value: 'manager', label: 'Manager' }, { value: 'member', label: 'Member' }, { value: 'viewer', label: 'Viewer' }]} />
          <div className="flex gap-3 pt-2">
            <Button onClick={handleAdd} className="flex-1">Add Member</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
