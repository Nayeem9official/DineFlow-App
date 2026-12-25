import { X } from 'lucide-react';
import { ToastMessage } from '../../types/dineflow';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] shadow-lg text-sm text-[var(--df-text)] transition-all"
        >
          <span
            className={
              t.tone === 'success'
                ? 'text-emerald-600 dark:text-emerald-300 font-medium'
                : t.tone === 'warning'
                ? 'text-amber-600 dark:text-amber-300 font-medium'
                : 'font-medium'
            }
          >
            {t.text}
          </span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="text-[var(--df-muted)] hover:text-[var(--df-text)] shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
