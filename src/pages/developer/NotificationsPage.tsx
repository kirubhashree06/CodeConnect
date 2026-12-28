import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  MessageSquareMore,
  Heart,
  Bookmark,
  Users,
  Megaphone,
  MessageSquare,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { EmptyState } from '../../components/common/EmptyState';
import { formatRelativeDate } from '../../utils/format';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead, clearNotifications } =
    useAppData();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = useMemo(
    () => notifications.filter((n) => (filter === 'unread' ? !n.read : true)),
    [notifications, filter]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'answer':
        return MessageSquareMore;
      case 'comment':
        return MessageSquare;
      case 'like':
        return Heart;
      case 'bookmark':
        return Bookmark;
      case 'announcement':
        return Megaphone;
      default:
        return Users;
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {unreadCount} unread {unreadCount === 1 ? 'update' : 'updates'} across answers, comments, and team announcements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#21304E] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-40 whitespace-nowrap"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Mark all read</span>
          </button>
          <button
            type="button"
            onClick={clearNotifications}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10 disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear all</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 w-fit rounded-lg bg-slate-100 dark:bg-[#0C1322] p-1 border border-slate-200 dark:border-[#182338]">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            filter === 'all'
              ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            filter === 'unread'
              ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'All caught up' : 'No notifications yet'}
          description="Updates from answers, comments, team threads, and announcements appear here."
        />
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-[#182338] rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322]">
          {items.map((item) => {
            const Icon = getIcon(item.type);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  markNotificationRead(item.id);
                  navigate(item.targetPath);
                }}
                className={`flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02] ${
                  !item.read ? 'bg-violet-500/[0.04]' : ''
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      !item.read
                        ? 'bg-violet-600/15 text-violet-500 dark:text-violet-300'
                        : 'bg-slate-100 dark:bg-[#162138] text-slate-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                      {!item.read && (
                        <span className="ml-2 text-[11px] font-medium text-violet-500">Unread</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{item.message}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatRelativeDate(item.createdAt)}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
