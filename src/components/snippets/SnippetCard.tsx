import { Link } from 'react-router-dom';
import { Bookmark, Eye, Heart, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { CodeSnippet } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../common/Avatar';
import { copyTextToClipboard, formatNumber, formatRelativeDate, getLanguageColor } from '../../utils/format';

interface SnippetCardProps {
  snippet: CodeSnippet;
}

export function SnippetCard({ snippet }: SnippetCardProps) {
  const { getUserById, isBookmarked, toggleBookmark, likedSnippets, toggleLikeSnippet, showToast } =
    useAppData();
  const [copied, setCopied] = useState(false);

  const author = getUserById(snippet.authorId);
  const bookmarked = isBookmarked('snippets', snippet.id);
  const liked = likedSnippets.includes(snippet.id);
  const langColor = getLanguageColor(snippet.language);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyTextToClipboard(snippet.code);
    if (ok) {
      setCopied(true);
      showToast('Code copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5 transition-colors hover:border-violet-400/50 dark:hover:border-violet-500/40">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-medium truncate" style={{ color: langColor }}>
              {snippet.language}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{snippet.category}</span>
            {snippet.status === 'draft' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-500 font-medium">Draft</span>
              </>
            )}
            {snippet.status === 'flagged' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-rose-500 font-medium">Flagged</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="Copy code"
              aria-label={`Copy ${snippet.title}`}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                toggleBookmark('snippets', snippet.id);
              }}
              className={`rounded-md p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-white/5 ${
                bookmarked ? 'text-violet-500' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={bookmarked ? 'Remove bookmark' : 'Bookmark snippet'}
              aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark snippet'}
            >
              <Bookmark className="h-3.5 w-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <Link to={`/snippets/${snippet.id}`} className="mt-2.5 block">
          <h3 className="font-display text-base font-semibold leading-snug text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors line-clamp-2">
            {snippet.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {snippet.description}
        </p>

        {snippet.tags.length > 0 && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
            {snippet.tags.slice(0, 4).join(' · ')}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-[#182338] pt-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar user={author} size="xs" />
          <div className="min-w-0 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{author?.name || 'Engineer'}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{formatRelativeDate(snippet.createdAt)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1" title="Views">
            <Eye className="h-3.5 w-3.5" />
            {formatNumber(snippet.views)}
          </span>
          <button
            type="button"
            onClick={() => toggleLikeSnippet(snippet.id)}
            className={`inline-flex items-center gap-1 transition-colors ${
              liked ? 'text-rose-500' : 'hover:text-rose-400'
            }`}
            title={liked ? 'Unlike snippet' : 'Like snippet'}
          >
            <Heart className="h-3.5 w-3.5" fill={liked ? 'currentColor' : 'none'} />
            {snippet.likes}
          </button>
        </div>
      </div>
    </article>
  );
}
