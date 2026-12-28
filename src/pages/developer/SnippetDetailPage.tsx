import React, { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Heart,
  Eye,
  Pencil,
  Trash2,
  Flag,
  Send,
  Code2,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CodeBlock } from '../../components/common/CodeBlock';
import { Avatar } from '../../components/common/Avatar';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { EmptyState } from '../../components/common/EmptyState';
import { formatShortDate, formatRelativeDate, getLanguageColor } from '../../utils/format';

export function SnippetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    snippets,
    getUserById,
    isBookmarked,
    toggleBookmark,
    likedSnippets,
    toggleLikeSnippet,
    addSnippetComment,
    deleteSnippet,
    addReport,
    showToast,
  } = useAppData();

  const [commentText, setCommentText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const snippet = snippets.find((s) => s.id === id);

  const related = useMemo(() => {
    if (!snippet) return [];
    return snippets
      .filter(
        (s) =>
          s.id !== snippet.id &&
          s.status === 'published' &&
          (s.language === snippet.language || s.category === snippet.category)
      )
      .slice(0, 3);
  }, [snippets, snippet]);

  if (!snippet) {
    return (
      <EmptyState
        icon={Code2}
        title="Snippet not found"
        description="This code snippet may have been deleted or moved."
        actionLabel="Back to Code Snippets"
        onAction={() => navigate('/snippets')}
      />
    );
  }

  const author = getUserById(snippet.authorId);
  const canEdit =
    currentUser?.id === snippet.authorId ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'TEAM_LEADER';
  const bookmarked = isBookmarked('snippets', snippet.id);
  const liked = likedSnippets.includes(snippet.id);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    addSnippetComment(snippet.id, currentUser.id, commentText.trim());
    setCommentText('');
  };

  const handleDelete = () => {
    deleteSnippet(snippet.id);
    navigate('/snippets');
  };

  const handleReport = () => {
    if (!currentUser) return;
    addReport({
      contentType: 'snippet',
      contentId: snippet.id,
      contentTitle: snippet.title,
      reporterId: currentUser.id,
      reason: 'Flagged by engineer for technical accuracy or security review.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/snippets"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to snippets</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <>
              <Link
                to={`/snippets/${snippet.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#21304E] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Link>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#21304E] px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-amber-500 hover:border-amber-500/40"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main content */}
        <div className="xl:col-span-8 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-medium" style={{ color: getLanguageColor(snippet.language) }}>
                {snippet.language}
              </span>
              <span aria-hidden="true">·</span>
              <span>{snippet.category}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {formatShortDate(snippet.updatedAt)}</span>
              {snippet.status !== 'published' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={snippet.status === 'flagged' ? 'text-rose-500 font-medium' : 'text-amber-500 font-medium'}>
                    {snippet.status === 'flagged' ? 'Flagged for review' : 'Draft'}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {snippet.title}
            </h1>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {snippet.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleLikeSnippet(snippet.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  liked
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                    : 'border-slate-200 dark:border-[#21304E] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <Heart className="h-3.5 w-3.5" fill={liked ? 'currentColor' : 'none'} />
                <span className="font-mono tabular-nums">{snippet.likes} likes</span>
              </button>

              <button
                type="button"
                onClick={() => toggleBookmark('snippets', snippet.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  bookmarked
                    ? 'border-violet-500/40 bg-violet-500/10 text-violet-500 dark:text-violet-300'
                    : 'border-slate-200 dark:border-[#21304E] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
                <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums ml-auto">
                <Eye className="h-3.5 w-3.5" />
                {snippet.views} views
              </span>
            </div>
          </div>

          {/* Code block */}
          <CodeBlock
            code={snippet.code}
            language={snippet.language}
            onCopySuccess={() => showToast('Code copied to clipboard.')}
          />

          {/* Explanation & IO example */}
          <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                How it works
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {snippet.explanation}
              </p>
            </div>

            {snippet.inputOutputExample && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 dark:border-[#182338] pt-5">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    Example input
                  </p>
                  <pre className="rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {snippet.inputOutputExample.input}
                  </pre>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    Expected output
                  </p>
                  <pre className="rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {snippet.inputOutputExample.output}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Comments ({snippet.comments.length})
            </h2>

            <form onSubmit={handleCommentSubmit} className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share an improvement, edge case, or usage note..."
                className="flex-1 h-10 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500 transition-colors whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Post</span>
              </button>
            </form>

            {snippet.comments.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                No comments yet. Add the first review note above.
              </p>
            ) : (
              <div className="mt-5 divide-y divide-slate-100 dark:divide-[#182338]">
                {snippet.comments.map((comment) => {
                  const commenter = getUserById(comment.authorId);
                  return (
                    <div key={comment.id} className="py-4 first:pt-0 last:pb-0 flex gap-3">
                      <Avatar user={commenter} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {commenter?.name || 'Engineer'}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {formatRelativeDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right rail */}
        <aside className="xl:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">Author</p>
            <div className="flex items-center gap-3">
              <Avatar user={author} size="lg" />
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white truncate">{author?.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{author?.designation}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{author?.team}</p>
              </div>
            </div>
            {snippet.tags.length > 0 && (
              <div className="mt-4 border-t border-slate-100 dark:border-[#182338] pt-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tags</p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {snippet.tags.join(' · ')}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              Related snippets
            </p>
            {related.length === 0 ? (
              <p className="text-xs text-slate-500">No closely related snippets yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#182338]">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/snippets/${item.id}`}
                    className="block py-3 first:pt-0 last:pb-0 group"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-violet-500 dark:group-hover:text-violet-300 line-clamp-2">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono" style={{ color: getLanguageColor(item.language) }}>
                        {item.language}
                      </span>
                      {' · '}
                      {item.views} views
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete snippet"
        description={`Are you sure you want to permanently remove "${snippet.title}"?`}
        confirmLabel="Delete snippet"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
