<<<<<<< HEAD
import { Modal } from './Modal';
=======
import { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
>>>>>>> origin/main

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
<<<<<<< HEAD
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 dark:border-[#21304E] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap"
          >
=======
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-[#1E2B45] bg-white dark:bg-[#0C1322] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h3 id="confirm-modal-title" className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button type="button" variant="outline" size="md" onClick={onCancel}>
>>>>>>> origin/main
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={danger ? 'danger' : 'primary'}
            size="md"
            onClick={onConfirm}
<<<<<<< HEAD
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap ${
              danger
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-[#3B82F6] hover:bg-blue-600'
            }`}
          >
            {confirmLabel}
          </button>
        </>
      }
    />
=======
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
>>>>>>> origin/main
  );
}
