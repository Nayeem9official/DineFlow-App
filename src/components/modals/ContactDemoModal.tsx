import { useEffect, useState } from 'react';
import { X, Copy, Check, Mail } from 'lucide-react';

interface ContactDemoModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'warning') => void;
}

const DEMO_EMAIL = 'nymtech.official@gmail.com';
const MAILTO_URL = `mailto:${DEMO_EMAIL}?subject=${encodeURIComponent('DineFlow Custom POS & KDS Inquiry')}`;

export function ContactDemoModal({ open, onClose, onNotify }: ContactDemoModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_EMAIL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = DEMO_EMAIL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    onNotify('Email address copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-demo-title"
    >
      <div
        className="w-full max-w-md bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[var(--df-accent)]">DineFlow by NYM TECH</div>
            <h2 id="contact-demo-title" className="text-lg font-bold text-[var(--df-text)] mt-1">
              Contact NYM TECH Demo Team
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)] transition-colors"
            aria-label="Close contact dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[var(--df-muted)] p-4 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)]">
          Want a custom restaurant POS &amp; kitchen display system for your business? We can tailor and scale this platform to match your exact requirements. — NYM TECH
        </p>

        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--df-muted)]">Direct email</div>
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[var(--df-surface-2)] border border-[var(--df-border)]">
            <span className="font-mono text-xs sm:text-sm text-[var(--df-text)] truncate select-all">
              {DEMO_EMAIL}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--df-surface)] border border-[var(--df-border)] hover:border-[var(--df-accent)] text-xs font-semibold text-[var(--df-text)] transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--df-accent)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--df-muted)]" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)] transition-colors"
          >
            Close
          </button>
          <a
            href={MAILTO_URL}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Send email</span>
          </a>
        </div>
      </div>
    </div>
  );
}
