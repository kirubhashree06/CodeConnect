import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Calendar,
  Building2,
  Settings,
  Code2,
  MessageSquareMore,
  CheckCircle2,
  Eye,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../../components/common/Avatar';
import {
  formatShortDate,
  formatRelativeDate,
  formatNumber,
  getRoleLabel,
  getLanguageColor,
} from '../../utils/format';

type ContributionTab = 'snippets' | 'questions' | 'answers';

export function ProfilePage() {
  const { currentUser } = useAuth();
  const { snippets, questions, answers } = useAppData();
  const [activeTab, setActiveTab] = useState<ContributionTab>('snippets');

  if (!currentUser) return null;

  const mySnippets = snippets.filter((s) => s.authorId === currentUser.id);
  const myQuestions = questions.filter((q) => q.authorId === currentUser.id);
  const myAnswers = answers.filter((a) => a.authorId === currentUser.id);

  const totalViews =
    mySnippets.reduce((sum, s) => sum + s.views, 0) +
    myQuestions.reduce((sum, q) => sum + q.views, 0);
  const helpfulVotes = myAnswers.reduce((sum, a) => sum + a.helpfulVotes, 0);

  return (
    <div className="max-w-5xl space-y-6">
      {/* Profile hero card with cover banner */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] shadow-xs">
        <div className="relative h-28 sm:h-32 bg-gradient-to-r from-[#111827] via-[#1E3A5F] to-[#3B82F6]/80">
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-10 sm:-mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
              <div className="rounded-full ring-4 ring-white dark:ring-[#111827] w-fit">
                <Avatar user={currentUser} size="xl" />
              </div>
              <div className="min-w-0 pb-1">
                <p className="font-mono text-xs font-medium text-[#3B82F6]">
                  {currentUser.employeeId} · {getRoleLabel(currentUser.role)}
                </p>
                <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </h1>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                  {currentUser.designation} · {currentUser.team}
                </p>
              </div>
            </div>

            <Link
              to="/settings"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 transition-colors"
            >
              <Settings className="h-4 w-4" />
              <span>Edit profile</span>
            </Link>
          </div>

          {currentUser.bio && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {currentUser.bio}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {currentUser.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1E293B] px-3 py-1 font-mono text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-100 dark:border-[#1E293B] pt-5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="truncate">{currentUser.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{currentUser.department}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{currentUser.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
              <span>Joined {formatShortDate(currentUser.joinedDate)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contribution stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Snippets shared</span>
            <Code2 className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {mySnippets.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Questions posted</span>
            <MessageSquareMore className="h-4 w-4 text-[#3B82F6]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {myQuestions.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Helpful answers</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {myAnswers.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {helpfulVotes} helpful votes
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total reach</span>
            <Eye className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {formatNumber(totalViews)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Views across posts</p>
        </div>
      </div>

      {/* Tabbed contributions */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1E293B] px-6 py-4">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#0B1120] p-1 border border-slate-200 dark:border-[#1E293B]" role="tablist" aria-label="Developer contributions">
            {([
              { id: 'snippets', label: `Snippets (${mySnippets.length})` },
              { id: 'questions', label: `Questions (${myQuestions.length})` },
              { id: 'answers', label: `Answers (${myAnswers.length})` },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            to={activeTab === 'questions' ? '/questions/ask' : '/snippets/new'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] hover:underline whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{activeTab === 'questions' ? 'Ask a question' : 'Upload snippet'}</span>
          </Link>
        </div>

        <div className="p-6">
          {activeTab === 'snippets' && (
            mySnippets.length === 0 ? (
              <p className="text-sm text-slate-500">You have not uploaded any snippets yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                {mySnippets.map((s) => (
                  <Link key={s.id} to={`/snippets/${s.id}`} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 group">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-[#3B82F6] truncate">
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono" style={{ color: getLanguageColor(s.language) }}>{s.language}</span>
                        {' · '}{s.category}{' · '}{formatRelativeDate(s.createdAt)}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">{s.views} views</span>
                  </Link>
                ))}
              </div>
            )
          )}

          {activeTab === 'questions' && (
            myQuestions.length === 0 ? (
              <p className="text-sm text-slate-500">You have not posted any technical questions yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                {myQuestions.map((q) => (
                  <Link key={q.id} to={`/questions/${q.id}`} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 group">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-[#3B82F6] truncate">
                        {q.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono" style={{ color: getLanguageColor(q.technology) }}>{q.technology}</span>
                        {' · '}{q.status}{' · '}{formatRelativeDate(q.createdAt)}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">{q.views} views</span>
                  </Link>
                ))}
              </div>
            )
          )}

          {activeTab === 'answers' && (
            myAnswers.length === 0 ? (
              <p className="text-sm text-slate-500">You have not submitted any answers yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                {myAnswers.map((a) => {
                  const parent = questions.find((q) => q.id === a.questionId);
                  return (
                    <Link key={a.id} to={`/questions/${a.questionId}`} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 group">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-[#3B82F6] truncate">
                          {parent?.title || 'Technical solution'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                          {a.isAccepted ? 'Accepted solution · ' : ''}{a.content}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">{a.helpfulVotes} votes</span>
                    </Link>
                  );
                })}
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}
