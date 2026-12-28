import { Link } from 'react-router-dom';
import { Mail, MapPin, Calendar, Building2, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../../components/common/Avatar';
import { formatShortDate, formatRelativeDate, getRoleLabel, getLanguageColor } from '../../utils/format';

export function ProfilePage() {
  const { currentUser } = useAuth();
  const { snippets, questions, answers } = useAppData();

  if (!currentUser) return null;

  const mySnippets = snippets.filter((s) => s.authorId === currentUser.id);
  const myQuestions = questions.filter((q) => q.authorId === currentUser.id);
  const myAnswers = answers.filter((a) => a.authorId === currentUser.id);

  return (
    <div className="max-w-5xl space-y-6">
      <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar user={currentUser} size="xl" />
            <div>
              <p className="font-mono text-xs text-violet-500 dark:text-violet-400">
                {currentUser.employeeId} · {getRoleLabel(currentUser.role)}
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {currentUser.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {currentUser.designation} · {currentUser.team}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {currentUser.bio}
              </p>
            </div>
          </div>

          <Link
            to="/settings"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-[#21304E] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            <Settings className="h-4 w-4" />
            <span>Edit profile</span>
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-100 dark:border-[#182338] pt-6 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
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
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Snippets shared</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {mySnippets.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Questions posted</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {myQuestions.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Solutions answered</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {myAnswers.length}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Programming skills
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {currentUser.skills.join(' · ')}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            My snippets
          </h2>
          {mySnippets.length === 0 ? (
            <p className="text-sm text-slate-500">You have not uploaded any snippets yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#182338]">
              {mySnippets.map((s) => (
                <Link key={s.id} to={`/snippets/${s.id}`} className="block py-3 first:pt-0 last:pb-0 group">
                  <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-violet-500 truncate">
                    {s.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono" style={{ color: getLanguageColor(s.language) }}>{s.language}</span>
                    {' · '}{formatRelativeDate(s.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            My questions
          </h2>
          {myQuestions.length === 0 ? (
            <p className="text-sm text-slate-500">You have not posted any technical questions yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#182338]">
              {myQuestions.map((q) => (
                <Link key={q.id} to={`/questions/${q.id}`} className="block py-3 first:pt-0 last:pb-0 group">
                  <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-blue-500 truncate">
                    {q.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono" style={{ color: getLanguageColor(q.technology) }}>{q.technology}</span>
                    {' · '}{formatRelativeDate(q.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
