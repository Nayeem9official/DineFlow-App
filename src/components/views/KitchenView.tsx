import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Undo2, Clock } from 'lucide-react';
import { Order, OrderStatus, RestaurantSettings } from '../../types/dineflow';
import { formatElapsed, getElapsedMinutes } from '../../lib/format';

interface KitchenViewProps {
  orders: Order[];
  settings: RestaurantSettings;
  hasUndo: boolean;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onUndoStatus: () => void;
  onToggleSound: () => void;
  onSelectOrder: (order: Order) => void;
}

const COLUMNS: Array<{
  status: 'Pending' | 'Preparing' | 'Ready';
  title: string;
  subtitle: string;
  next: OrderStatus;
  actionLabel: string;
  accentClass: string;
}> = [
  {
    status: 'Pending',
    title: 'New tickets',
    subtitle: 'Waiting to start',
    next: 'Preparing',
    actionLabel: 'Start preparing',
    accentClass: 'text-sky-600 dark:text-sky-300',
  },
  {
    status: 'Preparing',
    title: 'In progress',
    subtitle: 'Currently on the line',
    next: 'Ready',
    actionLabel: 'Mark ready',
    accentClass: 'text-amber-600 dark:text-amber-300',
  },
  {
    status: 'Ready',
    title: 'Ready for pickup',
    subtitle: 'Pass to server or guest',
    next: 'Completed',
    actionLabel: 'Mark served',
    accentClass: 'text-emerald-600 dark:text-emerald-300',
  },
];

export function KitchenView({
  orders,
  settings,
  hasUndo,
  onUpdateStatus,
  onUndoStatus,
  onToggleSound,
  onSelectOrder,
}: KitchenViewProps) {
  const [, setTick] = useState(0);

  // Refresh elapsed ticket timers every 20 seconds
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 20_000);
    return () => clearInterval(id);
  }, []);

  const activeCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Kitchen display</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            {activeCount} active ticket{activeCount === 1 ? '' : 's'} · updates live across tabs when guests order.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {hasUndo && (
            <button
              type="button"
              onClick={onUndoStatus}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-surface)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)] whitespace-nowrap"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo last
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              settings.kitchenSound
                ? 'border-[var(--df-accent)] bg-[var(--df-accent-soft)] text-[var(--df-accent)]'
                : 'border-[var(--df-border)] bg-[var(--df-surface)] text-[var(--df-muted)]'
            }`}
          >
            {settings.kitchenSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {settings.kitchenSound ? 'Chime on' : 'Chime off'}
          </button>
        </div>
      </div>

      {/* 3-Column Kitchen Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {COLUMNS.map((col) => {
          const items = orders
            .filter((o) => o.status === col.status)
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

          return (
            <section
              key={col.status}
              className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden"
            >
              <div className="px-4 py-3.5 border-b border-[var(--df-border)] flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[var(--df-text)]">{col.title}</h2>
                  <p className="text-[11px] text-[var(--df-muted)] mt-0.5">{col.subtitle}</p>
                </div>
                <span className={`font-mono tabular-nums text-lg font-bold ${col.accentClass}`}>
                  {items.length}
                </span>
              </div>

              <div className="p-3 space-y-3">
                {items.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[var(--df-muted)]">
                    No tickets in this stage.
                  </div>
                ) : (
                  items.map((order) => {
                    const elapsed = getElapsedMinutes(order.createdAt);
                    const urgent = elapsed >= 12 && col.status !== 'Ready';
                    return (
                      <article
                        key={order.id}
                        className={`p-4 rounded-lg border transition-colors ${
                          urgent
                            ? 'bg-amber-500/8 border-amber-500/40'
                            : 'bg-[var(--df-bg)] border-[var(--df-border)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <button
                            type="button"
                            onClick={() => onSelectOrder(order)}
                            className="text-left group"
                          >
                            <div className="font-mono text-xs font-bold text-[var(--df-accent)] group-hover:underline">
                              #{order.orderNumber}
                              {order.tableNumber ? ` · ${order.tableNumber}` : ` · ${order.orderType}`}
                            </div>
                            <div className="text-xs text-[var(--df-muted)] mt-0.5">
                              {order.customerName} · {order.source}
                            </div>
                          </button>
                          <div
                            className={`inline-flex items-center gap-1 text-[11px] font-mono tabular-nums whitespace-nowrap ${
                              urgent
                                ? 'text-amber-600 dark:text-amber-300 font-semibold'
                                : 'text-[var(--df-muted)]'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {formatElapsed(order.createdAt)}
                          </div>
                        </div>

                        <ul className="space-y-1.5 text-sm mb-3">
                          {order.items.map((item) => (
                            <li key={`${item.id}-${item.name}`} className="flex items-baseline gap-2 text-[var(--df-text)]">
                              <span className="font-mono tabular-nums font-bold text-[var(--df-accent)] text-xs w-5 shrink-0">
                                {item.quantity}×
                              </span>
                              <span className="font-medium leading-snug">{item.name}</span>
                            </li>
                          ))}
                        </ul>

                        {order.notes && (
                          <div className="mb-3 px-3 py-2 rounded-md bg-[var(--df-surface-2)] text-xs text-[var(--df-text)]">
                            <span className="font-semibold text-[var(--df-muted)]">Note: </span>
                            {order.notes}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onUpdateStatus(order.id, col.next)}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                            col.status === 'Ready'
                              ? 'border border-[var(--df-border)] bg-[var(--df-surface)] hover:bg-[var(--df-surface-2)] text-[var(--df-text)]'
                              : 'bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)]'
                          }`}
                        >
                          {col.actionLabel}
                        </button>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
