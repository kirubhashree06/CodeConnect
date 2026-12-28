import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../../components/common/Avatar';
import { formatRelativeDate, getLanguageColor } from '../../utils/format';

export function TeamContributionsPage() {
  const { snippets, questions, users } = useAppData();
  const [kind, setKind] = useState<'all' | 'snippets' | 'questions'>('all');

  const items = useMemo(() => {
    const list = [
      ...(kind === 'all' || kind === 'snippets'
        ? snippets.map((s) => ({
            id: `c-s-${s.id}`,
            type: 'Snippet',
            title: s.title,
            tech: s.language,
            authorId: s.authorId,
            date: s.createdAt,
            views: s.views,
            likes: s.likes,
            status: s.status,
            to: `/snippets/${s.id}`,
          }))
        : []),
      ...(kind === 'all' || kind === 'questions'
        ? questions.map((q) => ({
            id: `c-q-${q.id}`,
            type: 'Question',
            title: q.title,
            tech: q.technology,
            authorId: q.authorId,
            date: q.createdAt,
            views: q.views,
            likes: q.likes,
            status: q.status,
            to: `/questions/${q.id}`,
          }))
        : []),
    ];
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [snippets, questions, kind]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Team Contributions
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Audit snippets and technical questions published across your engineering groups.
          </p>
        </div>
        <div className="flex items-center rounded-lg bg-slate-100 dark:bg-[#0C1322] p-1 border border-slate-200 dark:border-[#182338]">
          {(['all', 'snippets', 'questions'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setKind(t)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                kind === t
                  ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#182338] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Title</th>
              <th className="px-4 py-3.5">Type / Stack</th>
              <th className="px-4 py-3.5">Author</th>
              <th className="px-4 py-3.5 text-right">Views</th>
              <th className="px-4 py-3.5 text-right">Likes</th>
              <th className="px-5 py-3.5">Published</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#182338]">
            {items.map((item) => {
              const author = users.find((u) => u.id === item.authorId);
              return (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 max-w-[320px]">
                    <Link to={item.to} className="font-medium text-slate-900 dark:text-white hover:text-violet-500 truncate block">
                      {item.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">{item.type} · </span>
                    <span className="font-mono" style={{ color: getLanguageColor(item.tech) }}>{item.tech}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <Avatar user={author} size="xs" />
                      <span className="text-xs text-slate-700 dark:text-slate-300">{author?.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">{item.views}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">{item.likes}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatRelativeDate(item.date)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
