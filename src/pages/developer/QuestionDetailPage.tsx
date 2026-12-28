import React, { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ThumbsUp,
  CheckCircle2,
  Send,
  Flag,
  Trash2,
  MessageSquareMore,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CodeBlock } from '../../components/common/CodeBlock';
import { Avatar } from '../../components/common/Avatar';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { EmptyState } from '../../components/common/EmptyState';
import { formatRelativeDate, getLanguageColor } from '../../utils/format';

export function QuestionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    questions,
    answers,
    getUserById,
    isBookmarked,
    toggleBookmark,
    likedQuestions,
    toggleLikeQuestion,
    addQuestionComment,
    addAnswer,
    votedAnswers,
    toggleHelpfulVote,
    acceptAnswer,
    deleteQuestion,
    addReport,
  } = useAppData();

  const [commentText, setCommentText] = useState('');
  const [answerContent, setAnswerContent] = useState('');
  const [answerCode, setAnswerCode] = useState('');
  const [answerLang, setAnswerLang] = useState('TypeScript');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const question = questions.find((q) => q.id === id);

  const questionAnswers = useMemo(() => {
    if (!question) return [];
    return answers
      .filter((a) => a.questionId === question.id)
      .sort((a, b) => {
        if (a.isAccepted && !b.isAccepted) return -1;
        if (!a.isAccepted && b.isAccepted) return 1;
        return b.helpfulVotes - a.helpfulVotes;
      });
  }, [answers, question]);

  if (!question) {
    return (
      <EmptyState
        icon={MessageSquareMore}
        title="Question not found"
        description="This question may have been removed or moved."
        actionLabel="Back to Questions"
        onAction={() => navigate('/questions')}
      />
    );
  }

  const author = getUserById(question.authorId);
  const bookmarked = isBookmarked('questions', question.id);
  const liked = likedQuestions.includes(question.id);
  const canModerate =
    currentUser?.id === question.authorId ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'TEAM_LEADER';

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    addQuestionComment(question.id, currentUser.id, commentText.trim());
    setCommentText('');
  };

  const handleAddAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerContent.trim() || !currentUser) return;
    addAnswer(question.id, currentUser.id, answerContent.trim(), answerCode, answerLang);
    setAnswerContent('');
    setAnswerCode('');
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/questions"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Q&amp;A</span>
        </Link>

        <div className="flex items-center gap-2">
          {canModerate && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              currentUser &&
              addReport({
                contentType: 'question',
                contentId: question.id,
                contentTitle: question.title,
                reporterId: currentUser.id,
                reason: 'Requested moderator verification of question content.',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#21304E] px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-amber-500"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Report</span>
          </button>
        </div>
      </div>

      {/* Question Card */}
      <article className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-medium" style={{ color: getLanguageColor(question.technology) }}>
              {question.technology}
            </span>
            <span aria-hidden="true">·</span>
            <span>Asked {formatRelativeDate(question.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{question.views} views</span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {question.title}
          </h1>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
          {question.description}
        </p>

        {question.errorMessage && (
          <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-3.5">
            <p className="text-xs font-medium text-rose-500 mb-1">Error message</p>
            <p className="font-mono text-xs text-rose-700 dark:text-rose-200 break-words">
              {question.errorMessage}
            </p>
          </div>
        )}

        {question.codeExample && (
          <CodeBlock code={question.codeExample} language={question.codeLanguage || question.technology} />
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 dark:border-[#182338] pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleLikeQuestion(question.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                liked
                  ? 'border-blue-500/40 bg-blue-500/10 text-blue-500'
                  : 'border-slate-200 dark:border-[#21304E] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" fill={liked ? 'currentColor' : 'none'} />
              <span className="font-mono tabular-nums">{question.likes} helpful</span>
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark('questions', question.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                bookmarked
                  ? 'border-violet-500/40 bg-violet-500/10 text-violet-500 dark:text-violet-300'
                  : 'border-slate-200 dark:border-[#21304E] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
              <span>{bookmarked ? 'Saved' : 'Save'}</span>
            </button>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {question.tags.join(' · ')}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Avatar user={author} size="sm" />
            <div className="text-xs">
              <p className="font-medium text-slate-900 dark:text-white">{author?.name}</p>
              <p className="text-slate-500 dark:text-slate-400">{author?.team}</p>
            </div>
          </div>
        </div>

        {/* Question comments */}
        <div className="border-t border-slate-100 dark:border-[#182338] pt-4 space-y-3">
          {question.comments.map((c) => {
            const commenter = getUserById(c.authorId);
            return (
              <p key={c.id} className="text-xs text-slate-600 dark:text-slate-400">
                <span className="font-medium text-slate-900 dark:text-slate-200">{commenter?.name}:</span>{' '}
                {c.content}{' '}
                <span className="text-slate-400">· {formatRelativeDate(c.createdAt)}</span>
              </p>
            );
          })}
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a brief clarifying comment..."
              className="flex-1 h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-200 dark:border-[#21304E] px-3 h-9 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              Comment
            </button>
          </form>
        </div>
      </article>

      {/* Answers list */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
          {questionAnswers.length} {questionAnswers.length === 1 ? 'Answer' : 'Answers'}
        </h2>

        {questionAnswers.map((answer) => {
          const aAuthor = getUserById(answer.authorId);
          const voted = votedAnswers.includes(answer.id);
          return (
            <div
              key={answer.id}
              className={`rounded-xl border p-6 space-y-4 bg-white dark:bg-[#0C1322] ${
                answer.isAccepted
                  ? 'border-emerald-500/40'
                  : 'border-slate-200 dark:border-[#182338]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Avatar user={aAuthor} size="sm" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {aAuthor?.name}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        {' · '}{aAuthor?.designation}
                      </span>
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      Answered {formatRelativeDate(answer.createdAt)}
                    </p>
                  </div>
                </div>
                {answer.isAccepted && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Accepted solution</span>
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {answer.content}
              </p>

              {answer.code && (
                <CodeBlock code={answer.code} language={answer.language || question.technology} />
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => toggleHelpfulVote(answer.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    voted
                      ? 'border-violet-500/40 bg-violet-500/10 text-violet-500 dark:text-violet-300'
                      : 'border-slate-200 dark:border-[#21304E] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" fill={voted ? 'currentColor' : 'none'} />
                  <span className="font-mono tabular-nums">{answer.helpfulVotes} helpful</span>
                </button>

                {canModerate && !answer.isAccepted && (
                  <button
                    type="button"
                    onClick={() => acceptAnswer(question.id, answer.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark accepted</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Add answer form */}
      <section className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Post your solution
        </h2>
        <form onSubmit={handleAddAnswer} className="mt-4 space-y-4">
          <textarea
            value={answerContent}
            onChange={(e) => setAnswerContent(e.target.value)}
            rows={4}
            placeholder="Explain the root cause and how your solution resolves it..."
            required
            className="w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="ans-code" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Optional code example
              </label>
              <select
                aria-label="Answer code language"
                value={answerLang}
                onChange={(e) => setAnswerLang(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-2.5 text-xs text-slate-700 dark:text-slate-200"
              >
                {['TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'SQL', 'CSS', 'Bash'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <textarea
              id="ans-code"
              value={answerCode}
              onChange={(e) => setAnswerCode(e.target.value)}
              rows={5}
              spellCheck={false}
              placeholder="// Optional working snippet"
              className="w-full rounded-xl border border-slate-700 bg-[#070B14] p-3.5 font-mono text-xs leading-5 text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 transition-colors"
            >
              <Send className="h-4 w-4" />
              <span>Submit answer</span>
            </button>
          </div>
        </form>
      </section>

      <ConfirmModal
        open={confirmDelete}
        title="Delete question"
        description={`Are you sure you want to delete "${question.title}" and all attached answers?`}
        confirmLabel="Delete question"
        danger
        onConfirm={() => {
          deleteQuestion(question.id);
          navigate('/questions');
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
