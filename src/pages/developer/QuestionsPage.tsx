import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Search, MessageSquareMore } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { QuestionCard } from '../../components/questions/QuestionCard';
import { EmptyState } from '../../components/common/EmptyState';

export function QuestionsPage() {
  const { questions, answers } = useAppData();

  const [query, setQuery] = useState('');
  const [tech, setTech] = useState('All');
  const [filterMode, setFilterMode] = useState<'all' | 'unanswered' | 'solved'>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'views' | 'popular'>('latest');

  const technologies = useMemo(() => {
    const set = new Set(questions.map((q) => q.technology));
    return ['All', ...Array.from(set).sort()];
  }, [questions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions
      .filter((item) => {
        const qAnswers = answers.filter((a) => a.questionId === item.id);
        const hasAccepted = qAnswers.some((a) => a.isAccepted);
        if (filterMode === 'unanswered' && qAnswers.length > 0) return false;
        if (filterMode === 'solved' && !hasAccepted) return false;
        if (tech !== 'All' && item.technology !== tech) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.technology.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'views') return b.views - a.views;
        if (sortBy === 'popular') return b.likes - a.likes;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [questions, answers, query, tech, filterMode, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Questions &amp; Answers
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search previously solved engineering issues or ask colleagues for guidance.
          </p>
        </div>
        <Link
          to="/questions/ask"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-4 w-4" />
          <span>Ask Question</span>
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-3.5 sm:p-4">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search technical questions, errors, or tags..."
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
          <div className="flex items-center overflow-x-auto rounded-lg bg-slate-100 dark:bg-[#080D18] p-1 border border-slate-200 dark:border-[#182338]">
            {([
              { id: 'all', label: 'All' },
              { id: 'unanswered', label: 'Unanswered' },
              { id: 'solved', label: 'Solved' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  filterMode === tab.id
                    ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by technology"
            value={tech}
            onChange={(e) => setTech(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            {technologies.map((item) => (
              <option key={item} value={item}>
                {item === 'All' ? 'All technologies' : item}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort questions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'views' | 'popular')}
            className="h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="latest">Latest questions</option>
            <option value="views">Most viewed</option>
            <option value="popular">Most popular</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        Showing {filtered.length} {filtered.length === 1 ? 'question' : 'questions'}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquareMore}
          title="No questions match your search"
          description="Adjust your technology or status filters, or post a new question for your peers."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setTech('All');
            setFilterMode('all');
          }}
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((q) => (
            <QuestionCard key={q.id} question={q} />
          ))}
        </div>
      )}
    </div>
  );
}
