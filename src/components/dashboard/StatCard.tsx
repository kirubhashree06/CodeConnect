import { Link } from 'react-router-dom';
import { LucideIcon, ArrowUpRight } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  accent?: 'violet' | 'blue' | 'sky' | 'indigo' | 'amber' | 'rose';
  to?: string;
  trend?: string;
}

const ACCENT_MAP: Record<NonNullable<StatCardProps['accent']>, string> = {
  violet: 'text-[#8B5CF6] bg-[#8B5CF6]/10',
  blue: 'text-[#3B82F6] bg-[#3B82F6]/10',
  sky: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
  indigo: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
  amber: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
  rose: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
};

<<<<<<< HEAD
export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  accent = 'blue',
  to,
  trend,
}: StatCardProps) {
  const cardClasses =
    'group block rounded-xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-5 shadow-xs shadow-slate-900/[0.02] transition-all duration-150 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]';

  const content = (
    <>
=======
export function StatCard({ label, value, detail, icon: Icon, accent = 'blue' }: StatCardProps) {
  return (
    <div className="cc-card cc-card-hover shadow-xs shadow-slate-900/[0.02]">
>>>>>>> origin/main
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-150 group-hover:scale-105 ${ACCENT_MAP[accent]}`}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="font-mono text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-white tabular-nums">
          {value}
        </p>
        {trend && (
          <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
            {trend}
          </span>
        )}
      </div>
      {detail && (
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{detail}</p>
          {to && (
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
          )}
        </div>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cardClasses}>
        {content}
      </Link>
    );
  }

  return <div className={cardClasses}>{content}</div>;
}
