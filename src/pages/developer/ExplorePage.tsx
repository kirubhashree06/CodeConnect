import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
<<<<<<< HEAD
import { Search, Bookmark, BookOpen, Code2, MessageSquareMore, CheckCircle2, Clock, X, SlidersHorizontal } from 'lucide-react';
=======
import { Search, X, Bookmark, BookOpen, Code2, MessageSquareMore, CheckCircle2, Clock } from 'lucide-react';
>>>>>>> origin/main
import { useAppData } from '../../context/AppDataContext';
import { POPULAR_SEARCHES } from '../../data/mockData';
import { getLanguageColor } from '../../utils/format';
import { EmptyState } from '../../components/common/EmptyState';

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    snippets,
    questions,
    answers,
    articles,
    categories,
    recentSearches,
    addRecentSearch,
    isBookmarked,
    toggleBookmark,
    getUserById,
  } = useAppData();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState<'all' | 'snippets' | 'questions' | 'solutions' | 'articles'>('all');
  const [category, setCategory] = useState('All');
  const [language, setLanguage] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'views' | 'likes'>('recent');

  useEffect(() => {
    const paramQ = searchParams.get('q');
    if (paramQ !== null && paramQ !== query) {
      setQuery(paramQ);
    }
  }, [searchParams]);

  const languages = useMemo(
    () => ['All', ...Array.from(new Set([...snippets.map((s) => s.language), ...questions.map((q) => q.technology)])).sort()],
    [snippets, questions]
  );

  const qLower = query.trim().toLowerCase();

  const matchedSnippets = useMemo(
    () =>
      snippets
        .filter((s) => {
          if (s.status !== 'published') return false;
          if (category !== 'All' && s.category !== category) return false;
          if (language !== 'All' && s.language !== language) return false;
          if (!qLower) return true;
          return (
            s.title.toLowerCase().includes(qLower) ||
            s.description.toLowerCase().includes(qLower) ||
            s.language.toLowerCase().includes(qLower) ||
            s.tags.some((t) => t.toLowerCase().includes(qLower))
          );
        })
        .sort((a, b) => {
          if (sortBy === 'views') return b.views - a.views;
          if (sortBy === 'likes') return b.likes - a.likes;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }),
    [snippets, category, language, qLower, sortBy]
  );

  const matchedQuestions = useMemo(
    () =>
      questions
        .filter((q) => {
          if (language !== 'All' && q.technology !== language) return false;
          if (!qLower) return true;
          return (
            q.title.toLowerCase().includes(qLower) ||
            q.description.toLowerCase().includes(qLower) ||
            q.technology.toLowerCase().includes(qLower) ||
            q.tags.some((t) => t.toLowerCase().includes(qLower))
          );
        })
        .sort((a, b) => {
          if (sortBy === 'views') return b.views - a.views;
          if (sortBy === 'likes') return b.likes - a.likes;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }),
    [questions, language, qLower, sortBy]
  );

  const matchedSolutions = useMemo(
    () =>
      answers.filter((a) => {
        if (!a.isAccepted && a.helpfulVotes < 10) return false;
        const parent = questions.find((q) => q.id === a.questionId);
        if (!parent) return false;
        if (language !== 'All' && parent.technology !== language) return false;
        if (!qLower) return true;
        return (
          a.content.toLowerCase().includes(qLower) ||
          parent.title.toLowerCase().includes(qLower)
        );
      }),
    [answers, questions, language, qLower]
  );

  const matchedArticles = useMemo(
    () =>
      articles.filter((art) => {
        if (category !== 'All' && art.category !== category) return false;
        if (!qLower) return true;
        return (
          art.title.toLowerCase().includes(qLower) ||
          art.summary.toLowerCase().includes(qLower) ||
          art.tags.some((t) => t.toLowerCase().includes(qLower))
        );
      }),
    [articles, category, qLower]
  );

  const totalCount =
    (activeTab === 'all' || activeTab === 'snippets' ? matchedSnippets.length : 0) +
    (activeTab === 'all' || activeTab === 'questions' ? matchedQuestions.length : 0) +
    (activeTab === 'all' || activeTab === 'solutions' ? matchedSolutions.length : 0) +
    (activeTab === 'all' || activeTab === 'articles' ? matchedArticles.length : 0);

  const runSearch = (term: string) => {
    setQuery(term);
    if (term.trim()) {
      addRecentSearch(term.trim());
      setSearchParams({ q: term.trim() });
    } else {
      setSearchParams({});
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-page text-slate-900 dark:text-white">
          Explore Knowledge
        </h1>
        <p className="mt-1 text-body text-slate-600 dark:text-slate-400">
          Search across code snippets, Q&amp;A threads, accepted solutions, and engineering playbooks.
        </p>
      </div>

      {/* Unified Search Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5 space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search errors, APIs, hooks, SQL queries, or architecture guides..."
              aria-label="Search knowledge base"
              className="h-11 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-10 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => runSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition-colors"
                aria-label="Clear search query"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-11 rounded-lg bg-[#3B82F6] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors whitespace-nowrap"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 mr-0.5">Popular:</span>
            {POPULAR_SEARCHES.slice(0, 5).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => runSearch(term)}
                className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1E293B] px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-[#3B82F6]/50 hover:text-[#3B82F6] transition-colors whitespace-nowrap"
              >
                {term}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {recentSearches.slice(0, 3).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => runSearch(term)}
                  className="rounded-md bg-slate-100 dark:bg-[#162138] px-2 py-0.5 hover:text-[#3B82F6] transition-colors whitespace-nowrap"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-slate-100 dark:border-[#182338] pt-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#080D18] p-1 border border-slate-200 dark:border-[#182338]">
            {([
              { id: 'all', label: 'All' },
              { id: 'snippets', label: `Snippets (${matchedSnippets.length})` },
              { id: 'questions', label: `Questions (${matchedQuestions.length})` },
              { id: 'solutions', label: `Solutions (${matchedSolutions.length})` },
              { id: 'articles', label: `Articles (${matchedArticles.length})` },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select
              aria-label="Filter by language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === 'All' ? 'All languages' : lang}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort results"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'views' | 'likes')}
              className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <option value="recent">Sort: Most recent</option>
              <option value="views">Sort: Most viewed</option>
              <option value="likes">Sort: Most liked</option>
            </select>
          </div>
        </div>

        {(category !== 'All' || language !== 'All' || sortBy !== 'recent') && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-[#182338] pt-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Active filters:
            </span>
            {category !== 'All' && (
              <button
                type="button"
                onClick={() => setCategory('All')}
                className="inline-flex items-center gap-1 rounded-full bg-[#3B82F6]/10 px-2.5 py-1 font-medium text-[#3B82F6] hover:bg-[#3B82F6]/20 transition-colors"
              >
                <span>Category: {category}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {language !== 'All' && (
              <button
                type="button"
                onClick={() => setLanguage('All')}
                className="inline-flex items-center gap-1 rounded-full bg-[#8B5CF6]/10 px-2.5 py-1 font-medium text-[#8B5CF6] hover:bg-[#8B5CF6]/20 transition-colors"
              >
                <span>Language: {language}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {sortBy !== 'recent' && (
              <button
                type="button"
                onClick={() => setSortBy('recent')}
                className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 dark:bg-slate-700 px-2.5 py-1 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                <span>Sort: {sortBy === 'views' ? 'Most viewed' : 'Most liked'}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setLanguage('All');
                setSortBy('recent');
              }}
              className="ml-auto text-xs font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* Live result count banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        <p className="tabular-nums">
          Found <span className="font-semibold text-slate-900 dark:text-white">{totalCount}</span>{' '}
          {totalCount === 1 ? 'result' : 'results'}
          {qLower && (
            <>
              {' '}for <span className="font-mono font-medium text-[#3B82F6]">&ldquo;{query.trim()}&rdquo;</span>
            </>
          )}
        </p>
      </div>

      {totalCount === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching knowledge items"
          description="Try a broader keyword or clear your active language and category filters."
          actionLabel="Clear search"
          onAction={() => {
            setQuery('');
            setCategory('All');
            setLanguage('All');
            setActiveTab('all');
            setSearchParams({});
          }}
        />
      ) : (
        <div className="space-y-8">
          {(activeTab === 'all' || activeTab === 'snippets') && matchedSnippets.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Code2 className="h-4 w-4 text-violet-500" />
                <h2>Code snippets</h2>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
                {matchedSnippets.slice(0, activeTab === 'all' ? 4 : 50).map((s) => (
                  <Link
                    key={s.id}
                    to={`/snippets/${s.id}`}
                    className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{s.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono" style={{ color: getLanguageColor(s.language) }}>{s.language}</span>
                        {' · '}{s.category}{' · '}{s.description}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">{s.views} views</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'questions') && matchedQuestions.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <MessageSquareMore className="h-4 w-4 text-blue-500" />
                <h2>Technical questions</h2>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
                {matchedQuestions.slice(0, activeTab === 'all' ? 4 : 50).map((q) => (
                  <Link
                    key={q.id}
                    to={`/questions/${q.id}`}
                    className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{q.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono" style={{ color: getLanguageColor(q.technology) }}>{q.technology}</span>
                        {' · '}{q.tags.join(' · ')}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">{q.likes} votes</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'solutions') && matchedSolutions.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <h2>Verified solutions</h2>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
                {matchedSolutions.slice(0, activeTab === 'all' ? 4 : 50).map((a) => {
                  const parent = questions.find((q) => q.id === a.questionId);
                  return (
                    <Link
                      key={a.id}
                      to={`/questions/${a.questionId}`}
                      className="block p-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <p className="text-xs font-medium text-emerald-500">Solution for: {parent?.title}</p>
                      <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{a.content}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'articles') && matchedArticles.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <BookOpen className="h-4 w-4 text-sky-400" />
                <h2>Knowledge articles &amp; playbooks</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchedArticles.map((article) => {
                  const author = getUserById(article.authorId);
                  const saved = isBookmarked('articles', article.id);
                  return (
                    <div
                      key={article.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{article.category} · {article.readTime}</span>
                          <button
                            type="button"
                            onClick={() => toggleBookmark('articles', article.id)}
                            className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-white/5 ${
                              saved ? 'text-violet-500' : 'text-slate-400'
                            }`}
                            aria-label="Bookmark article"
                          >
                            <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                        <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                          {article.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{article.summary}</p>
                      </div>
                      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                        By {author?.name} · {article.views} views
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
