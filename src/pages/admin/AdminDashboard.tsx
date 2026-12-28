import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Code2,
  MessageSquareMore,
  CheckCircle2,
  Flag,
  ArrowRight,
  Shield,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { StatCard } from '../../components/dashboard/StatCard';
import { Avatar } from '../../components/common/Avatar';
import { MONTHLY_CONTRIBUTION_DATA } from '../../data/mockData';
import { getRoleLabel } from '../../utils/format';

export function AdminDashboard() {
  const { currentUser } = useAuth();
  const { users, snippets, questions, answers, reports, categories } = useAppData();

  const activeUsers = useMemo(() => users.filter((u) => u.status === 'active').length, [users]);
  const pendingReports = useMemo(() => reports.filter((r) => r.status === 'pending').length, [reports]);

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 shadow-xs shadow-slate-900/[0.02]">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar user={currentUser || undefined} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#8B5CF6]">
              <Shield className="h-3.5 w-3.5" />
              <span>Role: {getRoleLabel(currentUser?.role || 'ADMIN')}</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white truncate">
              Welcome back, {currentUser?.name || 'Kirubhashree S'}!
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Oversee employees, permissions, content moderation, and platform health.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/admin/users"
            className="rounded-lg bg-[#111827] dark:bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E293B] dark:hover:bg-blue-600 transition-colors whitespace-nowrap"
          >
            Manage users
          </Link>
          <Link
            to="/admin/moderation"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#1E293B] px-4 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Moderation ({pendingReports})
          </Link>
        </div>
      </section>

      {/* 6 KPI cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total employees"
          value={users.length}
          detail={`${users.filter((u) => u.role === 'TEAM_LEADER').length} team leaders · ${users.filter((u) => u.role === 'ADMIN').length} admins`}
          icon={Users}
          accent="violet"
        />
        <StatCard
          label="Active users"
          value={activeUsers}
          detail={`${users.length - activeUsers} deactivated`}
          icon={UserCheck}
          accent="blue"
        />
        <StatCard
          label="Total snippets"
          value={snippets.length}
          detail={`${snippets.filter((s) => s.status === 'flagged').length} flagged`}
          icon={Code2}
          accent="sky"
        />
        <StatCard
          label="Total questions"
          value={questions.length}
          detail={`${questions.filter((q) => q.status === 'open').length} open threads`}
          icon={MessageSquareMore}
          accent="indigo"
        />
        <StatCard
          label="Total solutions"
          value={answers.length}
          detail={`${answers.filter((a) => a.isAccepted).length} accepted answers`}
          icon={CheckCircle2}
          accent="blue"
        />
        <StatCard
          label="Reported content"
          value={pendingReports}
          detail={`${reports.length} total logged reports`}
          icon={Flag}
          accent="rose"
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
                Platform growth trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">6-month engineering contribution volume</p>
            </div>
            <Link to="/admin/analytics" className="text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap">
              Full analytics
            </Link>
          </div>
          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_CONTRIBUTION_DATA} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
                <defs>
                  <linearGradient id="adminViolet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="adminBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #1E293B',
                    borderRadius: 10,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="solutions" stroke="#3B82F6" strokeWidth={2} fill="url(#adminBlue)" name="Solutions" />
                <Area type="monotone" dataKey="snippets" stroke="#8B5CF6" strokeWidth={2} fill="url(#adminViolet)" name="Snippets" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white mb-4">
            Admin modules
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[
              { label: 'User & Role Management', desc: `${users.length} accounts`, to: '/admin/users' },
              { label: 'Snippet Management', desc: `${snippets.length} snippets`, to: '/admin/snippets' },
              { label: 'Question Management', desc: `${questions.length} threads`, to: '/admin/questions' },
              { label: 'Content Moderation', desc: `${pendingReports} pending reviews`, to: '/admin/moderation' },
              { label: 'Reports Management', desc: `${reports.length} logged reports`, to: '/admin/reports' },
              { label: 'Categories', desc: `${categories.length} taxonomy groups`, to: '/admin/categories' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0 group"
              >
                <div>
                  <p className="text-sm font-medium text-[#0F172A] dark:text-white group-hover:text-[#3B82F6] transition-colors">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-[#3B82F6] transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
