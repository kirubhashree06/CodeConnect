import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, Flag, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { formatRelativeDate, getLanguageColor } from '../../utils/format';

export function SnippetManagementPage() {
  const { snippets, getUserById, updateSnippet, deleteSnippet } = useAppData();
  const [query, setQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = snippets.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.language.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Snippet Management
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Approve, flag, or remove shared code snippets across the organization.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search snippets by title, language, or category..."
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] pl-9 pr-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#182338] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Snippet</th>
              <th className="px-4 py-3.5">Language</th>
              <th className="px-4 py-3.5">Author</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Views</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#182338]">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                <td className="px-5 py-3.5 max-w-[300px]">
                  <Link to={`/snippets/${s.id}`} className="font-medium text-slate-900 dark:text-white hover:text-violet-500 block truncate">
                    {s.title}
                  </Link>
                  <p className="text-xs text-slate-400">{s.category} · {formatRelativeDate(s.createdAt)}</p>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs" style={{ color: getLanguageColor(s.language) }}>
                  {s.language}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                  {getUserById(s.authorId)?.name}
                </td>
                <td className="px-4 py-3.5 text-xs font-medium capitalize">
                  <span className={s.status === 'published' ? 'text-emerald-500' : s.status === 'flagged' ? 'text-rose-500' : 'text-amber-500'}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                  {s.views}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1">
                    {s.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => updateSnippet(s.id, { status: 'published' })}
                        className="rounded-lg p-1.5 text-emerald-500 hover:bg-emerald-500/10"
                        title="Publish / Approve"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateSnippet(s.id, { status: 'flagged' })}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-500/10 hover:text-amber-500"
                        title="Flag for review"
                      >
                        <Flag className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteId(s.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      title="Delete snippet"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete snippet"
        description="Permanently delete this snippet from CodeConnect?"
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          if (deleteId) deleteSnippet(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
