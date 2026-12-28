import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../../components/common/Avatar';
import { formatShortDate, getRoleLabel } from '../../utils/format';

export function TeamMembersPage() {
  const { users, snippets, questions, answers } = useAppData();
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('All');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(users.map((u) => u.department))).sort()],
    [users]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (dept !== 'All' && u.department !== dept) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.designation.toLowerCase().includes(q) ||
        u.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [users, query, dept]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Team Members
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Directory of engineers, skills, and knowledge-sharing output.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, title, or skill..."
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-9 pr-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by department"
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All departments' : d}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#182338] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Member</th>
              <th className="px-4 py-3.5">Department / Role</th>
              <th className="px-4 py-3.5">Primary Skills</th>
              <th className="px-4 py-3.5 text-right">Contributions</th>
              <th className="px-4 py-3.5">Joined</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#182338]">
            {filtered.map((user) => {
              const s = snippets.filter((x) => x.authorId === user.id).length;
              const q = questions.filter((x) => x.authorId === user.id).length;
              const a = answers.filter((x) => x.authorId === user.id).length;
              return (
                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="sm" />
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{user.designation}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                    <p>{user.department}</p>
                    <p className="text-slate-400">{getRoleLabel(user.role)}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                    {user.skills.slice(0, 3).join(' · ')}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-200">
                    {s + q + a} <span className="text-slate-400">({s}s/{q}q/{a}a)</span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatShortDate(user.joinedDate)}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium">
                    <span className={user.status === 'active' ? 'text-emerald-500' : 'text-slate-400'}>
                      {user.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
