import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  tone?: 'default' | 'info' | 'warning';
  compact?: boolean;
  children?: React.ReactNode;
}

const TONE_ICON_BG = {
  default: 'bg-slate-200/70 dark:bg-[#162138] text-slate-500 dark:text-slate-400',
  info: 'bg-[#3B82F6]/10 text-[#3B82F6]',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  tone = 'default',
  compact = false,
  children,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-[#1E2B45] bg-slate-50/70 dark:bg-[#0C1322]/60 px-6 text-center ${
        compact ? 'py-8' : 'py-14'
      }`}
    >
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${TONE_ICON_BG[tone]}`}>
        <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
<<<<<<< HEAD
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="rounded-lg bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] whitespace-nowrap"
            >
              {actionLabel}
            </button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
=======
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {actionLabel && onAction && (
        <Button type="button" variant="primary" size="md" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
>>>>>>> origin/main
      )}
      {children}
    </div>
  );
}
