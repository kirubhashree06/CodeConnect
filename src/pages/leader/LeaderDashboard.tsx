import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Code2, MessageSquareMore, ShieldAlert, ArrowRight } from 'lucide-react';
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
import { formatRelativeDate, getRoleLabel } from '../../utils/format';

export function LeaderDashboard() {
  const { currentUser } = useAuth();
  const { users, snippets, questions, answers, reports } = useAppData();

  const teamMembers = useMemo(() => {
    const sameDept = users.filter((u) => u.department === currentUser?.department);
    return sameDept.length > 0 ? sameDept : users;
  }, [users, currentUser?.department]);

  const teamIds = useMemo(() => new Set(teamMembers.map((m) => m.id)), [teamMembers]);

  const teamSnippets = useMemo(
    () => snippets.filter((s) => teamIds.has(s.authorId)),
    [snippets, teamIds]
  );
  const teamQuestions = useMemo(
    () => questions.filter((q) => teamIds.has(q.authorId)),
    [questions, teamIds]
  );
  const teamAnswers = useMemo(
    () => answers.filter((a) => teamIds.has(a.authorId)),
    [answers, teamIds]
  );
  const pendingReports = useMemo(
    () => reports.filter((r) => r.status === 'pending'),
    [reports]
  );

  const contributors = useMemo(() => {
    return teamMembers
      .map((member) => {
        const sCount = snippets.filter((s) => s.authorId === member.id).length;
        const qCount = questions.filter((q) => q.authorId === member.id).length;
        const aCount = answers.filter((a) => a.authorId === member.id).length;
        return { member, sCount, qCount, aCount, total: sCount + qCount + aCount };
      })
      .sort((a, b) => b.total - a.total);
  }, [teamMembers, snippets, questions, answers]);

  const timeline = useMemo(() => {
    const items = [
      ...teamSnippets.slice(0, 3).map((s) => ({
        id: `ls-${s.id}`,
        title: s.title,
        meta: `Snippet shared · ${formatRelativeDate(s.createdAt)}`,
        author: users.find((u) => u.id === s.authorId),
        date: s.createdAt,
        to: `/snippets/${s.id}`,
      })),
      ...teamQuestions.slice(0, 3).map((q) => ({
        id: `lq-${q.id}`,
        title: q.title,
        meta: `Question posted · ${formatRelativeDate(q.createdAt)}`,
        author: users.find((u) => u.id === q.authorId),
        date: q.createdAt,
        to: `/questions/${q.id}`,
      })),
    ];
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  }, [teamSnippets, teamQuestions, users]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 shadow-xs shadow-slate-900/[0.02]">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar user={currentUser || undefined} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#3B82F6]">
              <Users className="h-3.5 w-3.5" />
              <span>Role: {getRoleLabel(currentUser?.role || 'TEAM_LEADER')} · {currentUser?.department}</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white truncate">
              Welcome back, {currentUser?.name || 'Saajid V'}!
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Track squad contributions, knowledge-sharing velocity, and content reviews.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/leader/review"
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors whitespace-nowrap"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>Content review ({pendingReports.length})</span>
          </Link>
          <Link
            to="/leader/team"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#1E293B] px-4 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Team members
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Team members"
          value={teamMembers.length}
          detail={`${teamMembers.filter((m) => m.status === 'active').length} active in ${currentUser?.department}`}
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Team contributions"
          value={teamSnippets.length + teamQuestions.length + teamAnswers.length}
          detail="Snippets, questions, and answers"
          icon={Code2}
          accent="violet"
        />
        <StatCard
          label="Shared snippets"
          value={teamSnippets.length}
          detail={`${snippets.length} platform-wide`}
          icon={Code2}
          accent="sky"
        />
        <StatCard
          label="Questions & answers"
          value={`${teamQuestions.length} / ${teamAnswers.length}`}
          detail={`${pendingReports.length} pending reviews`}
          icon={MessageSquareMore}
          accent="indigo"
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
                Knowledge-sharing analytics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly snippets, questions, and verified solutions
              </p>
            </div>
            <Link to="/leader/analytics" className="text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap">
              Full analytics
            </Link>
          </div>
          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_CONTRIBUTION_DATA} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                <defs>
                  <linearGradient id="violetArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="blueArea" x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="solutions" stroke="#3B82F6" strokeWidth={2} fill="url(#blueArea)" name="Solutions" />
                <Area type="monotone" dataKey="snippets" stroke="#8B5CF6" strokeWidth={2} fill="url(#violetArea)" name="Snippets" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Most active contributors
            </h2>
            <Link to="/leader/team" className="text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap">
              Roster
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {contributors.slice(0, 5).map(({ member, sCount, qCount, aCount, total }) => (
              <div key={member.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar user={member} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate">{member.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {sCount} snippets · {qCount} Q · {aCount} ans
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-semibold text-[#3B82F6] tabular-nums shrink-0">
                  {total}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Recent team activities
          </h2>
          <Link to="/leader/contributions" className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap">
            <span>All contributions</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {timeline.map((item) => (
            <Link key={item.id} to={item.to} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0 group">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar user={item.author} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate group-hover:text-[#3B82F6] transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.author?.name} · {item.meta}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 group-hover:text-[#3B82F6]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
