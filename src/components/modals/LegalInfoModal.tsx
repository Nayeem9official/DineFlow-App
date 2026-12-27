import { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalTab = 'privacy' | 'terms';

interface LegalInfoModalProps {
  open: boolean;
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalInfoModal({ open, activeTab, onTabChange, onClose }: LegalInfoModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="w-full max-w-lg bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[var(--df-accent)]">DineFlow by NYM TECH</div>
            <h2 id="legal-modal-title" className="text-lg font-bold text-[var(--df-text)] mt-1">
              {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)] transition-colors"
            aria-label="Close legal dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--df-surface-2)]">
          <button
            type="button"
            onClick={() => onTabChange('privacy')}
            className={`flex-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'privacy'
                ? 'bg-[var(--df-surface)] text-[var(--df-text)] shadow-xs'
                : 'text-[var(--df-muted)] hover:text-[var(--df-text)]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onTabChange('terms')}
            className={`flex-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'terms'
                ? 'bg-[var(--df-surface)] text-[var(--df-text)] shadow-xs'
                : 'text-[var(--df-muted)] hover:text-[var(--df-text)]'
            }`}
          >
            Terms of Service
          </button>
        </div>

        {/* Body */}
        {activeTab === 'privacy' ? (
          <div className="space-y-3 text-sm leading-relaxed text-[var(--df-muted)] p-4 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)]">
            <p className="text-[var(--df-text)] font-medium">
              DineFlow is a simulated SaaS restaurant POS &amp; kitchen display demo created by NYM TECH.
            </p>
            <p>
              All orders, menu items, table layouts, customer records, and staff profiles are stored strictly inside your browser using <span className="font-mono text-xs text-[var(--df-accent)]">localStorage</span>. Changes sync only between open tabs of the same browser session.
            </p>
            <p>
              No external data collection, tracking, analytics transmission, or remote database storage takes place. You can export, clear, or reset all demo data anytime from Settings.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm leading-relaxed text-[var(--df-muted)] p-4 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)]">
            <p className="text-[var(--df-text)] font-medium">
              This interactive build is provided for demonstration and evaluation purposes only.
            </p>
            <p>
              DineFlow simulates a restaurant POS, QR menu ordering flow, and kitchen display workflow locally in your browser (<span className="font-mono text-xs text-[var(--df-accent)]">localStorage</span>). No real payments, SMS alerts, or live server orders are processed, and no external data is collected.
            </p>
            <p>
              For a production deployment tailored with cloud sync, authentication, and payment integrations for your restaurant, please reach out to NYM TECH via the Demo Team contact dialog.
            </p>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
