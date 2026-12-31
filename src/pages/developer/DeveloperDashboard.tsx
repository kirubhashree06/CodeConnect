import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  MessageSquareMore,
  CheckCircle2,
  Bookmark,
  Upload,
  HelpCircle,
  Compass,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { StatCard } from '../../components/dashboard/StatCard';
import { Avatar } from '../../components/common/Avatar';
import { formatRelativeDate, getLanguageColor, getRoleLabel } from '../../utils/format';

export function DeveloperDashboard() {
  const { currentUser } = useAuth();
  const { snippets, questions, answers, discussions, bookmarks, getUserById } = useAppData();

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  const publishedSnippets = useMemo(
    () => snippets.filter((s) => s.status === 'published'),
    [snippets]
  );

  const mySnippets = useMemo(
    () => snippets.filter((s) => s.authorId === currentUser?.id),
    [snippets, currentUser?.id]
  );
  const myQuestions = useMemo(
    () => questions.filter((q) => q.authorId === currentUser?.id),
    [questions, currentUser?.id]
  );
  const myAnswers = useMemo(
    () => answers.filter((a) => a.authorId === currentUser?.id),
    [answers, currentUser?.id]
  );

  const popularSnippets = useMemo(
    () => [...publishedSnippets].sort((a, b) => b.views - a.views).slice(0, 4),
    [publishedSnippets]
  );

  const trendingQuestions = useMemo(
    () => [...questions].sort((a, b) => b.views - a.views).slice(0, 4),
    [questions]
  );

  const languageStats = useMemo(() => {
    const counts = new Map<string, number>();
    publishedSnippets.forEach((s) => {
      counts.set(s.language, (counts.get(s.language) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count, fill: getLanguageColor(name) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [publishedSnippets]);

  const totalBookmarks =
    bookmarks.snippets.length + bookmarks.questions.length + bookmarks.articles.length;

  const recentActivity = useMemo(() => {
    const items = [
      ...publishedSnippets.slice(0, 3).map((s) => ({
        id: `act-s-${s.id}`,
        kind: 'Snippet',
        title: s.title,
        authorId: s.authorId,
        date: s.createdAt,
        to: `/snippets/${s.id}`,
      })),
      ...questions.slice(0, 3).map((q) => ({
        id: `act-q-${q.id}`,
        kind: 'Question',
        title: q.title,
        authorId: q.authorId,
        date: q.createdAt,
        to: `/questions/${q.id}`,
      })),
      ...discussions.slice(0, 2).map((d) => ({
        id: `act-d-${d.id}`,
        kind: 'Discussion',
        title: d.title,
        authorId: d.authorId,
        date: d.createdAt,
        to: '/discussions',
      })),
    ];
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
  }, [publishedSnippets, questions, discussions]);

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 shadow-xs shadow-slate-900/[0.02]">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar user={currentUser || undefined} size="lg" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#3B82F6]">
              Role: {getRoleLabel(currentUser?.role || 'DEVELOPER')} · {todayFormatted}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white truncate">
              Welcome back, {currentUser?.name || 'Kavitha S'}!
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {currentUser?.designation} · {currentUser?.team}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/snippets/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            <span>Quick Upload</span>
          </Link>
          <Link
            to="/questions/ask"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#1E293B] px-4 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Ask Question</span>
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-[#1E293B] whitespace-nowrap"
          >
            <Compass className="h-4 w-4" />
            <span>Explore</span>
          </Link>
        </div>
      </section>

      {/* Quick-access workspace navigation */}
      <section aria-label="Workspace quick links" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Explore Knowledge', meta: 'Unified search', to: '/explore', icon: Compass, color: 'text-[#3B82F6] bg-[#3B82F6]/10' },
          { label: 'Code Snippets', meta: `${publishedSnippets.length} published`, to: '/snippets', icon: Code2, color: 'text-[#8B5CF6] bg-[#8B5CF6]/10' },
          { label: 'Q&A Threads', meta: `${questions.length} active`, to: '/questions', icon: MessageSquareMore, color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10' },
          { label: 'Saved Bookmarks', meta: `${totalBookmarks} items`, to: '/bookmarks', icon: Bookmark, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-3.5 transition-all hover:border-[#3B82F6]/50 hover:shadow-xs"
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-white group-hover:text-[#3B82F6] transition-colors">
                  {item.label}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.meta}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Personal KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="My code snippets"
          value={mySnippets.length}
          detail={`${publishedSnippets.length} published platform-wide`}
          icon={Code2}
          accent="blue"
          to="/snippets"
        />
        <StatCard
          label="My questions"
          value={myQuestions.length}
          detail={`${questions.length} total Q&A threads`}
          icon={MessageSquareMore}
          accent="violet"
          to="/questions"
        />
        <StatCard
          label="My answers"
          value={myAnswers.length}
          detail={`${answers.length} community solutions`}
          icon={CheckCircle2}
          accent="sky"
          to="/profile"
        />
        <StatCard
          label="Bookmarks"
          value={totalBookmarks}
          detail={`${bookmarks.snippets.length} snippets · ${bookmarks.questions.length} Q&As`}
          icon={Bookmark}
          accent="indigo"
          to="/bookmarks"
        />
      </section>

      {/* My contributions quick access */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">My snippets</h2>
            <Link to="/snippets" className="text-xs font-medium text-[#3B82F6] hover:underline">View all</Link>
          </div>
          {mySnippets.length === 0 ? (
            <p className="text-xs text-slate-500">No snippets uploaded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mySnippets.slice(0, 3).map((s) => (
                <Link key={s.id} to={`/snippets/${s.id}`} className="block py-2.5 first:pt-0 last:pb-0 group">
                  <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate group-hover:text-[#3B82F6]">
                    {s.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.language} · {s.views} views</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">My questions</h2>
            <Link to="/questions" className="text-xs font-medium text-[#3B82F6] hover:underline">View all</Link>
          </div>
          {myQuestions.length === 0 ? (
            <p className="text-xs text-slate-500">No questions asked yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myQuestions.slice(0, 3).map((q) => (
                <Link key={q.id} to={`/questions/${q.id}`} className="block py-2.5 first:pt-0 last:pb-0 group">
                  <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate group-hover:text-[#3B82F6]">
                    {q.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{q.technology} · {q.status}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">My answers</h2>
            <Link to="/bookmarks" className="text-xs font-medium text-[#8B5CF6] hover:underline">Bookmarks</Link>
          </div>
          {myAnswers.length === 0 ? (
            <p className="text-xs text-slate-500">No answers submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myAnswers.slice(0, 3).map((a) => {
                const parent = questions.find((q) => q.id === a.questionId);
                return (
                  <Link key={a.id} to={`/questions/${a.questionId}`} className="block py-2.5 first:pt-0 last:pb-0 group">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate group-hover:text-[#3B82F6]">
                      {parent?.title || 'Technical solution'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{a.helpfulVotes} helpful votes</p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Recent Activity & Popular Languages */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Recent activities
            </h2>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivity.map((item) => {
              const author = getUserById(item.authorId);
              const pillClass =
                item.kind === 'Snippet'
                  ? 'bg-[#8B5CF6]/10 text-[#8B5CF6]'
                  : item.kind === 'Question'
                  ? 'bg-[#3B82F6]/10 text-[#3B82F6]'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="flex items-center justify-between gap-4 rounded-lg px-2 -mx-2 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-[#1E293B]/60 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar user={author} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${pillClass}`}>
                          {item.kind}
                        </span>
                        <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate group-hover:text-[#3B82F6] transition-colors">
                          {item.title}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {author?.name || 'Engineer'} · {formatRelativeDate(item.date)}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 flex flex-col">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white mb-1">
            Popular languages
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Published snippet count across active stacks
          </p>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={languageStats} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={88} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(59,130,246,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #1E293B',
                    borderRadius: 10,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Popular Snippets & Trending Questions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Popular snippets
            </h2>
            <Link to="/snippets" className="text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap">
              Browse snippets
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {popularSnippets.map((snippet) => (
              <Link
                key={snippet.id}
                to={`/snippets/${snippet.id}`}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 group"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate group-hover:text-[#3B82F6]">
                    {snippet.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono" style={{ color: getLanguageColor(snippet.language) }}>
                      {snippet.language}
                    </span>
                    {' · '}
                    {snippet.category}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                  {snippet.views} views
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Trending questions
            </h2>
            <Link to="/questions" className="text-xs font-semibold text-[#8B5CF6] hover:underline whitespace-nowrap">
              Open Q&amp;A
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {trendingQuestions.map((question) => {
              const count = answers.filter((a) => a.questionId === question.id).length;
              return (
                <Link
                  key={question.id}
                  to={`/questions/${question.id}`}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate group-hover:text-[#3B82F6]">
                      {question.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono" style={{ color: getLanguageColor(question.technology) }}>
                        {question.technology}
                      </span>
                      {' · '}
                      {count} {count === 1 ? 'answer' : 'answers'}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {question.views} views
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
