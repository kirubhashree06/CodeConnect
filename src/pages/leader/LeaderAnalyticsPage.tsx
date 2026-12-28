import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useAppData } from '../../context/AppDataContext';
import { MONTHLY_CONTRIBUTION_DATA } from '../../data/mockData';
import { getLanguageColor } from '../../utils/format';

export function LeaderAnalyticsPage() {
  const { snippets, questions, answers, users } = useAppData();

  const byLanguage = useMemo(() => {
    const counts = new Map<string, number>();
    snippets.forEach((s) => counts.set(s.language, (counts.get(s.language) || 0) + 1));
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count, fill: getLanguageColor(name) }))
      .sort((a, b) => b.count - a.count);
  }, [snippets]);

  const byDepartment = useMemo(() => {
    const map = new Map<string, { name: string; snippets: number; questions: number; answers: number }>();
    users.forEach((u) => {
      if (!map.has(u.department)) {
        map.set(u.department, { name: u.department, snippets: 0, questions: 0, answers: 0 });
      }
      const row = map.get(u.department)!;
      row.snippets += snippets.filter((s) => s.authorId === u.id).length;
      row.questions += questions.filter((q) => q.authorId === u.id).length;
      row.answers += answers.filter((a) => a.authorId === u.id).length;
    });
    return Array.from(map.values());
  }, [users, snippets, questions, answers]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Knowledge Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Measure contribution velocity, language distribution, and cross-team collaboration.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Monthly sharing velocity
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Jul – Dec 2026</p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_CONTRIBUTION_DATA} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1322',
                    border: '1px solid #243456',
                    borderRadius: 10,
                    color: '#f1f5f9',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="snippets" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} name="Snippets" />
                <Line type="monotone" dataKey="questions" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} name="Questions" />
                <Line type="monotone" dataKey="solutions" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} name="Solutions" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
            Snippets by language
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Current active library</p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byLanguage} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1322',
                    border: '1px solid #243456',
                    borderRadius: 10,
                    color: '#f1f5f9',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
          Contributions by department
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Snippets, questions, and answers combined</p>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDepartment} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0C1322',
                  border: '1px solid #243456',
                  borderRadius: 10,
                  color: '#f1f5f9',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="snippets" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Snippets" />
              <Bar dataKey="questions" fill="#38bdf8" radius={[4, 4, 0, 0]} name="Questions" />
              <Bar dataKey="answers" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Solutions" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
