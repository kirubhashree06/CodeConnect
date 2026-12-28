import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { UserProfile, UserRole } from '../../types';
import { Avatar } from '../../components/common/Avatar';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { getRoleLabel } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  email: '',
  employeeId: '',
  role: 'DEVELOPER' as UserRole,
  department: 'Core Platform',
  team: 'Frontend Architecture',
  designation: 'Software Engineer',
  location: 'Remote',
  skills: 'TypeScript, React',
};

export function UserManagementPage() {
  const { users, addUser, updateUser, deleteUser } = useAppData();
  const { currentUser } = useAuth();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.employeeId.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter]);

  const openCreate = () => {
    setEditingUser(null);
    setForm({
      ...EMPTY_FORM,
      employeeId: `CC-${Math.floor(1200 + Math.random() * 800)}`,
    });
    setModalOpen(true);
  };

  const openEdit = (user: UserProfile) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      employeeId: user.employeeId,
      role: user.role,
      department: user.department,
      team: user.team,
      designation: user.designation,
      location: user.location,
      skills: user.skills.join(', '),
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const skillsList = form.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingUser) {
      updateUser(editingUser.id, {
        name: form.name.trim(),
        email: form.email.trim(),
        employeeId: form.employeeId.trim(),
        role: form.role,
        department: form.department.trim(),
        team: form.team.trim(),
        designation: form.designation.trim(),
        location: form.location.trim(),
        skills: skillsList,
      });
    } else {
      addUser({
        name: form.name.trim(),
        email: form.email.trim(),
        employeeId: form.employeeId.trim() || `CC-${Date.now().toString().slice(-4)}`,
        role: form.role,
        department: form.department.trim(),
        team: form.team.trim(),
        designation: form.designation.trim(),
        location: form.location.trim(),
        skills: skillsList,
        avatarTint: 'bg-violet-600/20 text-violet-300',
        joinedDate: new Date().toISOString().slice(0, 10),
        status: 'active',
        bio: 'Engineering team member on CodeConnect.',
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Add, edit, deactivate employees, and manage platform roles.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add employee</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, employee ID, or department..."
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-9 pr-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
          className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          <option value="all">All roles</option>
          <option value="DEVELOPER">Developer</option>
          <option value="TEAM_LEADER">Team Leader</option>
          <option value="ADMIN">Administrator</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#182338] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Employee</th>
              <th className="px-4 py-3.5">ID</th>
              <th className="px-4 py-3.5">Department</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#182338]">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar user={user} size="sm" />
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {user.employeeId}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                  <p>{user.department}</p>
                  <p className="text-slate-400">{user.team}</p>
                </td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Change role for ${user.name}`}
                    value={user.role}
                    onChange={(e) => updateUser(user.id, { role: e.target.value as UserRole })}
                    className="h-8 rounded-lg border border-slate-200 dark:border-[#21304E] bg-slate-50 dark:bg-[#080D18] px-2 text-xs text-slate-800 dark:text-slate-200"
                  >
                    <option value="DEVELOPER">{getRoleLabel('DEVELOPER')}</option>
                    <option value="TEAM_LEADER">{getRoleLabel('TEAM_LEADER')}</option>
                    <option value="ADMIN">{getRoleLabel('ADMIN')}</option>
                  </select>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateUser(user.id, {
                        status: user.status === 'active' ? 'inactive' : 'active',
                      })
                    }
                    className={`text-xs font-medium underline-offset-4 hover:underline ${
                      user.status === 'active' ? 'text-emerald-500' : 'text-slate-400'
                    }`}
                  >
                    {user.status === 'active' ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(user)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-violet-400"
                      title="Edit employee"
                      aria-label={`Edit ${user.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={user.id === currentUser?.id}
                      onClick={() => setDeleteTarget(user)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-30"
                      title="Delete employee"
                      aria-label={`Delete ${user.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-[#1E2B45] bg-white dark:bg-[#0C1322] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {editingUser ? 'Edit Employee' : 'Add Employee'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Full name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Employee ID</label>
                  <input
                    required
                    value={form.employeeId}
                    onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 font-mono text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                    className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="DEVELOPER">Developer</option>
                    <option value="TEAM_LEADER">Team Leader</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Department</label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Designation</label>
                  <input
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Skills (comma separated)</label>
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 dark:border-[#21304E] px-4 py-2 text-sm text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
                >
                  {editingUser ? 'Save changes' : 'Add employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete employee"
        description={`Remove ${deleteTarget?.name} (${deleteTarget?.email}) from the platform directory?`}
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
