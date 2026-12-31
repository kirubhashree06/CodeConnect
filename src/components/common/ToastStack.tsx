import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';

const VARIANT_CONFIG = {
  success: {
    icon: CheckCircle2,
    label: 'Success',
    border: 'border-l-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    role: 'status' as const,
  },
  info: {
    icon: Info,
    label: 'Info',
    border: 'border-l-[#3B82F6]',
    badge: 'bg-[#3B82F6]/10 text-[#3B82F6]',
    role: 'status' as const,
  },
  warning: {
    icon: AlertTriangle,
    label: 'Notice',
    border: 'border-l-amber-500',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    role: 'alert' as const,
  },
};

export function ToastStack() {
  const { toasts, dismissToast } = useAppData();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none"
      aria-live="polite"
      aria-relevant="additions"
    >
      {toasts.map((toast) => {
        const config = VARIANT_CONFIG[toast.variant] || VARIANT_CONFIG.success;
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            role={config.role}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-[#1E293B] border-l-4 ${config.border} bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100 shadow-lg shadow-slate-900/15 dark:shadow-black/40 animate-page-enter`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${config.badge}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {config.label}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-slate-800 dark:text-slate-100 break-words">
                  {toast.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white shrink-0 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
