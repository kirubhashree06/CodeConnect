import React, { useMemo, useState } from 'react';
import { MessageSquare, Heart, Plus, Send, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../../components/common/Avatar';
import { formatRelativeDate } from '../../utils/format';

const CHANNELS = [
  'All',
  'Architecture',
  'Frontend Guild',
  'Reliability',
  'Data Platform',
  'Developer Experience',
  'Announcements',
  'Applied ML',
];

export function DiscussionsPage() {
  const { currentUser } = useAuth();
  const {
    discussions,
    getUserById,
    addDiscussion,
    addDiscussionReply,
    likedDiscussions,
    toggleLikeDiscussion,
  } = useAppData();

  const [channel, setChannel] = useState('All');
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newChannel, setNewChannel] = useState('Architecture');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(discussions[0]?.id || null);

  const filtered = useMemo(
    () => discussions.filter((d) => channel === 'All' || d.channel === channel),
    [discussions, channel]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim() || !currentUser) return;
    const tags = newTags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    addDiscussion(currentUser.id, newTitle.trim(), newChannel, newContent.trim(), tags);
    setNewTitle('');
    setNewContent('');
    setNewTags('');
    setComposerOpen(false);
  };

  const handleReply = (e: React.FormEvent, discussionId: string) => {
    e.preventDefault();
    const text = replyDrafts[discussionId]?.trim();
    if (!text || !currentUser) return;
    addDiscussionReply(discussionId, currentUser.id, text);
    setReplyDrafts((prev) => ({ ...prev, [discussionId]: '' }));
    setExpandedId(discussionId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Discussions &amp; Collaboration
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Team conversations, RFC proposals, postmortem notes, and technical announcements.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 transition-colors whitespace-nowrap shrink-0"
        >
          {composerOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{composerOpen ? 'Close composer' : 'Start discussion'}</span>
        </button>
      </div>

      {composerOpen && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-violet-500/35 bg-white dark:bg-[#0C1322] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="disc-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Discussion topic
              </label>
              <input
                id="disc-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Proposal: shared TypeScript lint rules across repos"
                required
                className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3.5 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="disc-channel" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Channel
              </label>
              <select
                id="disc-channel"
                value={newChannel}
                onChange={(e) => setNewChannel(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white"
              >
                {CHANNELS.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={3}
            placeholder="Share context, trade-offs, or questions for the team..."
            required
            className="w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              placeholder="Tags (comma separated)"
              className="h-9 sm:w-64 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors"
            >
              Publish thread
            </button>
          </div>
        </form>
      )}

      {/* Channel filters */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-2">
        {CHANNELS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setChannel(c)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              channel === c
                ? 'bg-violet-600/15 text-violet-700 dark:text-violet-200'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((discussion) => {
          const author = getUserById(discussion.authorId);
          const liked = likedDiscussions.includes(discussion.id);
          const isOpen = expandedId === discussion.id;

          return (
            <article
              key={discussion.id}
              className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar user={author} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {author?.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {discussion.channel} · {formatRelativeDate(discussion.createdAt)}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                  {discussion.views} views
                </span>
              </div>

              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {discussion.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {discussion.content}
              </p>

              {discussion.tags.length > 0 && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {discussion.tags.join(' · ')}
                </p>
              )}

              <div className="mt-4 flex items-center gap-4 border-t border-slate-100 dark:border-[#182338] pt-3.5 text-xs">
                <button
                  type="button"
                  onClick={() => toggleLikeDiscussion(discussion.id)}
                  className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                    liked ? 'text-rose-500' : 'text-slate-500 dark:text-slate-400 hover:text-rose-400'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" fill={liked ? 'currentColor' : 'none'} />
                  <span className="font-mono tabular-nums">{discussion.likes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : discussion.id)}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400 hover:text-violet-400 transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span className="font-mono tabular-nums">
                    {discussion.replies.length} {discussion.replies.length === 1 ? 'reply' : 'replies'}
                  </span>
                </button>
              </div>

              {isOpen && (
                <div className="mt-4 border-t border-slate-100 dark:border-[#182338] pt-4 space-y-4">
                  {discussion.replies.length > 0 && (
                    <div className="space-y-3">
                      {discussion.replies.map((reply) => {
                        const rAuthor = getUserById(reply.authorId);
                        return (
                          <div key={reply.id} className="flex gap-3">
                            <Avatar user={rAuthor} size="sm" />
                            <div className="min-w-0 flex-1 rounded-lg bg-slate-50 dark:bg-[#080D18] px-3.5 py-2.5">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {rAuthor?.name}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-500 dark:text-slate-400">
                                  {formatRelativeDate(reply.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                                {reply.content}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <form onSubmit={(e) => handleReply(e, discussion.id)} className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[discussion.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [discussion.id]: e.target.value }))
                      }
                      placeholder="Write a reply..."
                      className="flex-1 h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 h-9 text-xs font-medium text-white hover:bg-violet-500 transition-colors"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Reply</span>
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
