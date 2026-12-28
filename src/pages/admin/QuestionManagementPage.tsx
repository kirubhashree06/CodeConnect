import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, Flag, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { formatRelativeDate, getLanguageColor } from '../../utils/format';

export function QuestionManagementPage() {
  const { questions, answers, getUserById, updateQuestion, deleteQuestion } = useAppData();
  const [query, setQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = questions.filter((q) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return (
      q.title.toLowerCase().includes(term) ||
      q.technology.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Question Management
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Moderate technical Q&amp;A threads, review flagged posts, or clean up duplicates.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions or technologies..."
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-9 pr-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#182338] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Question</th>
              <th className="px-4 py-3.5">Technology</th>
              <th className="px-4 py-3.5">Author</th>
              <th className="px-4 py-3.5">Answers</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#182338]">
            {filtered.map((q) => {
              const count = answers.filter((a) => a.questionId === q.id).length;
              return (
                <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 max-w-[320px]">
                    <Link to={`/questions/${q.id}`} className="font-medium text-slate-900 dark:text-white hover:text-blue-500 block truncate">
                      {q.title}
                    </Link>
                    <p className="text-xs text-slate-400">{formatRelativeDate(q.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs" style={{ color: getLanguageColor(q.technology) }}>
                    {q.technology}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                    {getUserById(q.authorId)?.name}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-slate-500">{count}</td>
                  <td className="px-4 py-3.5 text-xs font-medium capitalize">
                    <span className={q.status === 'answered' ? 'text-emerald-500' : q.status === 'flagged' ? 'text-rose-500' : 'text-blue-400'}>
                      {q.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      {q.status === 'flagged' ? (
                        <button
                          type="button"
                          onClick={() => updateQuestion(q.id, { status: count > 0 ? 'answered' : 'open' })}
                          className="rounded-lg p-1.5 text-emerald-500 hover:bg-emerald-500/10"
                          title="Restore question"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateQuestion(q.id, { status: 'flagged' })}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-500/10 hover:text-amber-500"
                          title="Flag question"
                        >
                          <Flag className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteId(q.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                        title="Delete question"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete question"
        description="Permanently delete this question and its answers?"
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          if (deleteId) deleteQuestion(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
