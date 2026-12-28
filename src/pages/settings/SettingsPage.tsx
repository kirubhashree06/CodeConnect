import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

export function SettingsPage() {
  const { currentUser, logout } = useAuth();
  const { updateUser, theme, setTheme, notificationPrefs, setNotificationPrefs, showToast } =
    useAppData();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || '');
  const [designation, setDesignation] = useState(currentUser?.designation || '');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [skillsText, setSkillsText] = useState(currentUser?.skills.join(', ') || '');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    updateUser(currentUser.id, {
      name: name.trim(),
      designation: designation.trim(),
      department: department.trim(),
      location: location.trim(),
      bio: bio.trim(),
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPwd || newPwd !== confirmPwd) {
      showToast('New passwords do not match.', 'warning');
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    showToast('Password updated (frontend demo simulation).');
  };

  const togglePref = (key: keyof typeof notificationPrefs) => {
    setNotificationPrefs({
      ...notificationPrefs,
      [key]: !notificationPrefs[key],
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your profile details, theme preference, notifications, and account security.
        </p>
      </div>

      {/* Edit profile */}
      <form
        onSubmit={handleProfileSave}
        className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Profile information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Designation</label>
            <input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Department</label>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Skills (comma separated)</label>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-500">
            Save profile
          </button>
        </div>
      </form>

      {/* Theme preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
          Theme preference
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose between the default Light Enterprise workspace or Dark Navy mode.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              theme === 'light'
                ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#0F172A]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E293B]'
            }`}
          >
            <Sun className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-sm font-semibold">Light Enterprise</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Soft gray canvas with white cards</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              theme === 'dark'
                ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-white'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E293B]'
            }`}
          >
            <Moon className="h-5 w-5 text-[#60A5FA]" />
            <div>
              <p className="text-sm font-semibold">Dark Navy</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Low-light engineering workspace</p>
            </div>
          </button>
        </div>
      </section>

      {/* Notification preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Notification preferences
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-[#182338]">
          {([
            { key: 'answers', label: 'New answers', desc: 'Alert when a colleague answers your question.' },
            { key: 'comments', label: 'Comments & replies', desc: 'Alert on snippet and discussion comments.' },
            { key: 'likes', label: 'Likes & helpful votes', desc: 'Notify when your contributions receive votes.' },
            { key: 'bookmarks', label: 'Bookmark milestones', desc: 'Notify when shared snippets are frequently saved.' },
            { key: 'teamUpdates', label: 'Team updates', desc: 'Squad threads and weekly highlights.' },
            { key: 'announcements', label: 'Platform announcements', desc: 'Security and governance notices from admins.' },
          ] as const).map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{item.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notificationPrefs[item.key]}
                onClick={() => togglePref(item.key)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  notificationPrefs[item.key] ? 'bg-violet-600' : 'bg-slate-300 dark:bg-[#21304E]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    notificationPrefs[item.key] ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Change password UI */}
      <form
        onSubmit={handlePasswordSave}
        className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Change password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="password"
            placeholder="Current password"
            value={currentPwd}
            onChange={(e) => setCurrentPwd(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="password"
            placeholder="New password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPwd}
            onChange={(e) => setConfirmPwd(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg border border-slate-200 dark:border-[#21304E] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            Update password
          </button>
        </div>
      </form>

      {/* Sign out */}
      <section className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Sign out of CodeConnect
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your saved snippets, bookmarks, and preferences stay stored locally in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-rose-500/35 px-4 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/10 whitespace-nowrap"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
