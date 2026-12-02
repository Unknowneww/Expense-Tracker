import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Expense } from '../types/expense';
import { formatCurrency, formatDisplayDate } from '../utils/formatters';

interface ConfirmDeleteModalProps {
  /** Expense pending deletion, or null when the dialog is closed */
  expense: Expense | null;
  /** Cancel deletion and close dialog */
  onCancel: () => void;
  /** Confirm deletion of the selected expense */
  onConfirm: () => void;
}

/**
 * Accessible confirmation modal shown before permanently deleting an expense.
 */
export function ConfirmDeleteModal({
  expense,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  // Allow closing the modal with the Escape key
  useEffect(() => {
    if (!expense) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expense, onCancel]);

  if (!expense) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="delete-modal-title" className="text-base font-semibold text-slate-900">
                Delete expense
              </h2>
              <p id="delete-modal-description" className="text-sm text-slate-500 mt-0.5">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{expense.title}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {expense.category} · {formatDisplayDate(expense.date)}
            </p>
          </div>
          <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums shrink-0">
            {formatCurrency(expense.amount)}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
          >
            Delete expense
          </button>
        </div>
      </div>
    </div>
  );
}
