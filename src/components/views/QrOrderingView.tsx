import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, Printer, ExternalLink } from 'lucide-react';
import { DiningTable, RestaurantSettings } from '../../types/dineflow';

interface QrOrderingViewProps {
  tables: DiningTable[];
  settings: RestaurantSettings;
  initialTableCode?: string;
  onOpenCustomerMenu: (tableCode: string) => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'warning') => void;
}

export function QrOrderingView({
  tables,
  settings,
  initialTableCode,
  onOpenCustomerMenu,
  onNotify,
}: QrOrderingViewProps) {
  const [selectedCode, setSelectedCode] = useState(
    initialTableCode || tables[3]?.code || tables[0]?.code || 'T01'
  );
  const [customBase, setCustomBase] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (initialTableCode) setSelectedCode(initialTableCode);
  }, [initialTableCode]);

  const targetUrl = (() => {
    try {
      const base = customBase.trim() || `${window.location.origin}${window.location.pathname}`;
      const u = new URL(base);
      u.searchParams.set('view', 'order');
      u.searchParams.set('table', selectedCode);
      return u.href;
    } catch {
      return `${window.location.origin}/?view=order&table=${encodeURIComponent(selectedCode)}`;
    }
  })();

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(targetUrl, {
      width: 440,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#142219',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      onNotify(`Link copied for Table ${selectedCode}.`, 'success');
    } catch {
      onNotify('Could not copy automatically — select the URL field to copy.', 'warning');
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `DineFlow-${selectedCode}-QR.png`;
    a.click();
    onNotify(`Downloaded QR code for Table ${selectedCode}.`, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">QR ordering</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            Generate offline-ready table QR codes that open the digital menu with the table pre-selected.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenCustomerMenu(selectedCode)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold self-start sm:self-auto whitespace-nowrap"
        >
          <span>Preview menu ({selectedCode})</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Controls */}
        <section className="p-6 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] space-y-5">
          <div>
            <h2 className="text-base font-bold text-[var(--df-text)]">Table QR setup</h2>
            <p className="text-xs text-[var(--df-muted)] mt-1">
              Scanning opens the customer menu and syncs submitted orders live to this dashboard and kitchen display.
            </p>
          </div>

          <div>
            <label htmlFor="qrTableSelect" className="block text-xs font-medium text-[var(--df-muted)] mb-1.5">
              Select table
            </label>
            <select
              id="qrTableSelect"
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
            >
              {tables.map((t) => (
                <option key={t.id} value={t.code}>
                  Table {t.code} · {t.seats} seats ({t.zone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="qrCustomBase" className="block text-xs font-medium text-[var(--df-muted)] mb-1.5">
              Custom host URL (optional)
            </label>
            <input
              id="qrCustomBase"
              type="url"
              value={customBase}
              onChange={(e) => setCustomBase(e.target.value)}
              placeholder={window.location.origin}
              className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-muted)]"
            />
          </div>

          <div>
            <label htmlFor="qrTargetUrl" className="block text-xs font-medium text-[var(--df-muted)] mb-1.5">
              Generated menu URL
            </label>
            <input
              id="qrTargetUrl"
              type="text"
              readOnly
              value={targetUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-surface-2)] border border-[var(--df-border)] text-xs font-mono text-[var(--df-text)]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)]"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy link
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print table card
            </button>
          </div>
        </section>

        {/* Printable Table Tent Preview */}
        <section className="p-6 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] flex flex-col items-center">
          <div className="print-area w-full max-w-[290px]">
            <div className="bg-white text-[#152219] rounded-xl p-6 text-center shadow-lg border border-[#e3eae4]">
              <div className="text-sm font-display font-extrabold tracking-tight text-[#16271c]">
                DineFlow · {settings.name}
              </div>
              <div className="my-5 flex items-center justify-center min-h-[200px]">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code for Table ${selectedCode}`}
                    className="w-[200px] h-[200px] rounded-md"
                  />
                ) : (
                  <div className="text-xs text-slate-500">Generating QR code...</div>
                )}
              </div>
              <h3 className="text-xl font-display font-extrabold tracking-tight text-[#152219]">
                Scan to order
              </h3>
              <div className="text-xs font-mono font-bold tracking-widest text-[#2f7d4d] mt-1.5">
                TABLE {selectedCode}
              </div>
              <p className="text-[11px] text-[#5e6e63] mt-3 leading-relaxed">
                {settings.tagline}
              </p>
              <div className="mt-4 pt-3 border-t border-[#e7ece8] text-[9px] tracking-widest text-[#7d8b81]">
                POWERED BY NYM TECH
              </div>
            </div>
          </div>
          <p className="text-xs text-[var(--df-muted)] mt-4 text-center">
            Print and place this card on Table {selectedCode}.
          </p>
        </section>
      </div>
    </div>
  );
}
