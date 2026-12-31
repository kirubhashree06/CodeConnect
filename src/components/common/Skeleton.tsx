import { BrandMark } from './BrandMark';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse motion-reduce:animate-none rounded-md bg-slate-200/80 dark:bg-slate-800/80 ${className}`}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-9 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-3 w-36" />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-20 rounded-full" />
        <Skeleton className="h-3 w-12" />
      </div>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-5/6" />
      <div className="pt-2 flex items-center gap-2">
        <Skeleton className="h-6 w-6 rounded-full" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Skeleton className="h-9 w-9 rounded-full shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton className="h-3 w-14 shrink-0" />
    </div>
  );
}

export function PageLoadingSkeleton({ label = 'Restoring session...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] px-6 py-12"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-8 shadow-sm text-center space-y-6">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-4/5 mx-auto" />
          <Skeleton className="h-3 w-3/5 mx-auto" />
        </div>
        <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#3B82F6] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}
