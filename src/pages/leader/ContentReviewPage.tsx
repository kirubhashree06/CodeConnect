import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { EmptyState } from '../../components/common/EmptyState';
import { formatRelativeDate } from '../../utils/format';

export function ContentReviewPage({ title = 'Content Review' }: { title?: string }) {
  const { reports, getUserById, updateReportStatus, updateSnippet } = useAppData();
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved' | 'dismissed'>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const visible = reports.filter((r) => filter === 'all' || r.status === filter);

  const getLink = (type: string, id: string) => {
    if (type === 'snippet') return `/snippets/${id}`;
    if (type === 'question') return `/questions/${id}`;
    return '/discussions';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review reported snippets, questions, and discussion threads to maintain engineering quality.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#0C1322] p-1 border border-slate-200 dark:border-[#182338]">
          {(['all', 'pending', 'reviewed', 'resolved', 'dismissed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === status
                  ? 'bg-white dark:bg-[#162138] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No reports in this queue"
          description="Everything matching the selected filter has already been addressed."
        />
      ) : (
        <div className="space-y-4">
          {visible.map((report) => {
            const reporter = getUserById(report.reporterId);
            const statusColor =
              report.status === 'pending'
                ? 'text-amber-500'
                : report.status === 'resolved'
                ? 'text-emerald-500'
                : report.status === 'dismissed'
                ? 'text-slate-400'
                : 'text-blue-400';

            return (
              <div
                key={report.id}
                className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold capitalize ${statusColor}`}>{report.status}</span>
                      <span className="text-slate-400">·</span>
                      <span className="capitalize text-slate-500 dark:text-slate-400">{report.contentType}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Reported by {reporter?.name || 'Member'} · {formatRelativeDate(report.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {report.contentTitle}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{report.reason}</p>
                    {report.notes && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Reviewer note: {report.notes}
                      </p>
                    )}
                  </div>

                  <Link
                    to={getLink(report.contentType, report.contentId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#21304E] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Open item</span>
                  </Link>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 border-t border-slate-100 dark:border-[#182338] pt-4">
                  <input
                    type="text"
                    value={noteDrafts[report.id] || ''}
                    onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [report.id]: e.target.value }))}
                    placeholder="Optional review note..."
                    className="flex-1 h-9 rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-xs text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateReportStatus(report.id, 'reviewed', noteDrafts[report.id] || report.notes)}
                      className="rounded-lg border border-blue-500/30 px-3 h-9 text-xs font-medium text-blue-500 hover:bg-blue-500/10"
                    >
                      Mark reviewed
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateReportStatus(report.id, 'resolved', noteDrafts[report.id] || 'Resolved after review.');
                        if (report.contentType === 'snippet') {
                          updateSnippet(report.contentId, { status: 'published' });
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 h-9 text-xs font-medium text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Resolve &amp; Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReportStatus(report.id, 'dismissed', noteDrafts[report.id] || 'Dismissed.')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-[#21304E] px-3 h-9 text-xs font-medium text-slate-500 hover:text-rose-500"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Dismiss</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
