import { Link } from 'react-router-dom';
import { Bookmark, Eye, MessageSquare, CheckCircle2, ThumbsUp } from 'lucide-react';
import { TechnicalQuestion } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../common/Avatar';
import { formatNumber, formatRelativeDate, getLanguageColor } from '../../utils/format';

interface QuestionCardProps {
  question: TechnicalQuestion;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const { answers, getUserById, isBookmarked, toggleBookmark, likedQuestions, toggleLikeQuestion } =
    useAppData();
  const author = getUserById(question.authorId);
  const qAnswers = answers.filter((a) => a.questionId === question.id);
  const hasAccepted = qAnswers.some((a) => a.isAccepted);
  const bookmarked = isBookmarked('questions', question.id);
  const liked = likedQuestions.includes(question.id);
  const techColor = getLanguageColor(question.technology);

  return (
    <article className="group rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-5 transition-colors hover:border-blue-400/50 dark:hover:border-blue-500/40">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex sm:flex-col items-center sm:items-end justify-start gap-4 sm:gap-1.5 sm:w-24 shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          <div className={`inline-flex items-center gap-1 ${hasAccepted ? 'text-emerald-500 font-semibold' : ''}`}>
            {hasAccepted && <CheckCircle2 className="h-3.5 w-3.5" />}
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{qAnswers.length} ans</span>
          </div>
          <div className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            <span>{formatNumber(question.views)}</span>
          </div>
          <button
            type="button"
            onClick={() => toggleLikeQuestion(question.id)}
            className={`inline-flex items-center gap-1 transition-colors ${
              liked ? 'text-blue-500' : 'hover:text-blue-400'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" fill={liked ? 'currentColor' : 'none'} />
            <span>{question.likes}</span>
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-medium" style={{ color: techColor }}>
                  {question.technology}
                </span>
                <span aria-hidden="true">·</span>
                <span>{hasAccepted ? 'Solved' : qAnswers.length === 0 ? 'Unanswered' : 'Answered'}</span>
                {question.status === 'flagged' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-500 font-medium">Flagged</span>
                  </>
                )}
              </div>
              <Link to={`/questions/${question.id}`} className="mt-1.5 block">
                <h3 className="font-display text-base font-semibold leading-snug text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">
                  {question.title}
                </h3>
              </Link>
            </div>
            <button
              type="button"
              onClick={() => toggleBookmark('questions', question.id)}
              className={`shrink-0 rounded-md p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-white/5 ${
                bookmarked ? 'text-violet-500' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
              aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
            >
              <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
            {question.description}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{question.tags.join(' · ')}</span>
            <div className="flex items-center gap-2 shrink-0">
              <Avatar user={author} size="xs" />
              <span className="font-medium text-slate-700 dark:text-slate-300">{author?.name}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeDate(question.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
