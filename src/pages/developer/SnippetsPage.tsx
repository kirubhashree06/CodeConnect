import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Code2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { SnippetCard } from '../../components/snippets/SnippetCard';
import { EmptyState } from '../../components/common/EmptyState';

export function SnippetsPage() {
  const { snippets, categories } = useAppData();
  const { currentUser } = useAuth();

  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('All');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'likes'>('recent');
  const [scope, setScope] = useState<'all' | 'mine'>('all');

  const languages = useMemo(() => {
    const set = new Set(snippets.map((s) => s.language));
    return ['All', ...Array.from(set).sort()];
  }, [snippets]);

  const categoryOptions = useMemo(
    () => ['All', ...Array.from(new Set([...categories.map((c) => c.name), ...snippets.map((s) => s.category)])).sort()],
    [categories, snippets]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snippets
      .filter((s) => {
        if (scope === 'mine') {
          if (s.authorId !== currentUser?.id) return false;
        } else if (s.status === 'draft' && s.authorId !== currentUser?.id) {
          return false;
        }
        if (language !== 'All' && s.language !== language) return false;
        if (category !== 'All' && s.category !== category) return false;
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.language.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.views - a.views;
        if (sortBy === 'likes') return b.likes - a.likes;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [snippets, query, language, category, sortBy, scope, currentUser?.id]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Code Snippets
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse, copy, and share vetted reusable utilities across engineering squads.
          </p>
        </div>
        <Link
          to="/snippets/new"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Upload Snippet</span>
        </Link>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-3.5 sm:p-4">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, description, or tag..."
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
          <div className="flex items-center overflow-x-auto rounded-lg bg-slate-100 dark:bg-[#080D18] p-1 border border-slate-200 dark:border-[#182338]">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                scope === 'all'
                  ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Snippets
            </button>
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                scope === 'mine'
                  ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              My Uploads
            </button>
          </div>

          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang === 'All' ? 'All languages' : lang}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All categories' : cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort snippets"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular' | 'likes')}
            className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            <option value="recent">Recently uploaded</option>
            <option value="popular">Most viewed</option>
            <option value="likes">Most liked</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        Showing {filtered.length} {filtered.length === 1 ? 'snippet' : 'snippets'}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No snippets match your filters"
          description="Try clearing your search query or switching language and category filters."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setLanguage('All');
            setCategory('All');
            setScope('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} />
          ))}
        </div>
      )}
    </div>
  );
}
