import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, Code2, MessageSquareMore, BookOpen } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { EmptyState } from '../../components/common/EmptyState';
import { getLanguageColor } from '../../utils/format';

export function BookmarksPage() {
  const { bookmarks, snippets, questions, articles, toggleBookmark, getUserById } = useAppData();
  const [filterType, setFilterType] = useState<'all' | 'snippets' | 'questions' | 'articles'>('all');

  const savedSnippets = useMemo(
    () => snippets.filter((s) => bookmarks.snippets.includes(s.id)),
    [snippets, bookmarks.snippets]
  );
  const savedQuestions = useMemo(
    () => questions.filter((q) => bookmarks.questions.includes(q.id)),
    [questions, bookmarks.questions]
  );
  const savedArticles = useMemo(
    () => articles.filter((a) => bookmarks.articles.includes(a.id)),
    [articles, bookmarks.articles]
  );

  const visibleCount =
    (filterType === 'all' || filterType === 'snippets' ? savedSnippets.length : 0) +
    (filterType === 'all' || filterType === 'questions' ? savedQuestions.length : 0) +
    (filterType === 'all' || filterType === 'articles' ? savedArticles.length : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Bookmarks
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Personal library of saved snippets, Q&amp;A solutions, and engineering playbooks.
          </p>
        </div>

        <div className="flex items-center overflow-x-auto max-w-full gap-1 rounded-lg bg-slate-100 dark:bg-[#0C1322] p-1 border border-slate-200 dark:border-[#182338]">
          {([
            { id: 'all', label: 'All' },
            { id: 'snippets', label: `Snippets (${savedSnippets.length})` },
            { id: 'questions', label: `Questions (${savedQuestions.length})` },
            { id: 'articles', label: `Articles (${savedArticles.length})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                filterType === tab.id
                  ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visibleCount === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved items in this view"
          description="Bookmark useful snippets, questions, or guides while browsing to find them quickly later."
        >
          <Link
            to="/explore"
            className="mt-5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors"
          >
            Explore knowledge
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-6">
          {(filterType === 'all' || filterType === 'snippets') && savedSnippets.length > 0 && (
            <section className="space-y-3">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Code2 className="h-4 w-4 text-violet-500" />
                <span>Saved snippets</span>
              </h2>
              <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
                {savedSnippets.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-4 p-4">
                    <Link to={`/snippets/${s.id}`} className="min-w-0 flex-1 group">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-violet-500">
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono" style={{ color: getLanguageColor(s.language) }}>{s.language}</span>
                        {' · '}{s.category}{' · '}By {getUserById(s.authorId)?.name}
                      </p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark('snippets', s.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors shrink-0"
                      title="Remove bookmark"
                      aria-label={`Remove ${s.title} from bookmarks`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(filterType === 'all' || filterType === 'questions') && savedQuestions.length > 0 && (
            <section className="space-y-3">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <MessageSquareMore className="h-4 w-4 text-blue-500" />
                <span>Saved questions &amp; solutions</span>
              </h2>
              <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
                {savedQuestions.map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-4 p-4">
                    <Link to={`/questions/${q.id}`} className="min-w-0 flex-1 group">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-blue-500">
                        {q.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono" style={{ color: getLanguageColor(q.technology) }}>{q.technology}</span>
                        {' · '}{q.status === 'answered' ? 'Solved' : 'Open'}{' · '}By {getUserById(q.authorId)?.name}
                      </p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark('questions', q.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors shrink-0"
                      title="Remove bookmark"
                      aria-label={`Remove ${q.title} from bookmarks`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(filterType === 'all' || filterType === 'articles') && savedArticles.length > 0 && (
            <section className="space-y-3">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <BookOpen className="h-4 w-4 text-sky-400" />
                <span>Saved knowledge articles</span>
              </h2>
              <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
                {savedArticles.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{a.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {a.category} · {a.readTime} · {a.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark('articles', a.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors shrink-0"
                      title="Remove bookmark"
                      aria-label={`Remove ${a.title} from bookmarks`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
