import { X, Printer, Trash2 } from 'lucide-react';
import { Order, OrderStatus, RestaurantSettings } from '../../types/dineflow';
import { formatMoney, formatShortDateTime, getNextOrderStatus } from '../../lib/format';
import { OrderStatusText } from '../ui/StatusLabel';

interface OrderDetailDrawerProps {
  order: Order | null;
  settings: RestaurantSettings;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onUpdatePayment: (orderId: string, payment: Order['paymentMethod']) => void;
  onDelete: (orderId: string) => void;
}

const ALL_STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export function OrderDetailDrawer({
  order,
  settings,
  onClose,
  onUpdateStatus,
  onUpdatePayment,
  onDelete,
}: OrderDetailDrawerProps) {
  if (!order) return null;

  const nextStatus = getNextOrderStatus(order.status);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-[var(--df-surface)] border-l border-[var(--df-border)] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--df-border)] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-semibold text-[var(--df-accent)]">
              #{order.orderNumber}
            </div>
            <h2 className="text-lg font-bold text-[var(--df-text)] mt-0.5">{order.customerName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
            aria-label="Close order details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="flex items-center justify-between text-xs text-[var(--df-muted)]">
            <span>
              {order.orderType}
              {order.tableNumber ? ` · Table ${order.tableNumber}` : ''} · {order.source}
            </span>
            <OrderStatusText status={order.status} />
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-[var(--df-border)] text-xs">
            <div>
              <div className="text-[var(--df-muted)] mb-1">Phone</div>
              <div className="font-medium text-[var(--df-text)] font-mono">{order.phone || '—'}</div>
            </div>
            <div>
              <div className="text-[var(--df-muted)] mb-1">Placed</div>
              <div className="font-medium text-[var(--df-text)] tabular-nums">
                {formatShortDateTime(order.createdAt)}
              </div>
            </div>
            <div className="col-span-2">
              <label className="block text-[var(--df-muted)] mb-1">Payment status</label>
              <select
                value={order.paymentMethod}
                onChange={(e) => onUpdatePayment(order.id, e.target.value as Order['paymentMethod'])}
                className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface-2)] border border-[var(--df-border)] text-xs font-medium text-[var(--df-text)]"
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="bKash / Nagad">bKash / Nagad</option>
              </select>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="text-xs font-semibold text-[var(--df-muted)] mb-3">Ordered items</h3>
            <div className="divide-y divide-[var(--df-border)]">
              {order.items.map((item) => (
                <div key={`${item.id}-${item.name}`} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--df-text)]">
                      {item.quantity} × {item.name}
                    </div>
                    <div className="text-xs text-[var(--df-muted)] font-mono tabular-nums">
                      {formatMoney(item.unitPrice, settings.currencySymbol)} each
                    </div>
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-[var(--df-text)] shrink-0">
                    {formatMoney(item.unitPrice * item.quantity, settings.currencySymbol)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.notes && (
            <div className="p-3.5 rounded-lg bg-[var(--df-surface-2)] text-xs text-[var(--df-text)]">
              <div className="font-semibold text-[var(--df-muted)] mb-1">Kitchen notes</div>
              {order.notes}
            </div>
          )}

          {/* Totals */}
          <div className="space-y-1.5 text-xs pt-3 border-t border-[var(--df-border)]">
            <div className="flex justify-between text-[var(--df-muted)]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatMoney(order.subtotal, settings.currencySymbol)}</span>
            </div>
            <div className="flex justify-between text-[var(--df-muted)]">
              <span>Tax</span>
              <span className="font-mono tabular-nums">{formatMoney(order.tax, settings.currencySymbol)}</span>
            </div>
            {order.serviceCharge > 0 && (
              <div className="flex justify-between text-[var(--df-muted)]">
                <span>Service charge</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(order.serviceCharge, settings.currencySymbol)}
                </span>
              </div>
            )}
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-300">
                <span>Discount</span>
                <span className="font-mono tabular-nums">-{formatMoney(order.discount, settings.currencySymbol)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[var(--df-text)] pt-2 border-t border-[var(--df-border)]">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatMoney(order.total, settings.currencySymbol)}</span>
            </div>
          </div>

          {/* Status Selector */}
          <div>
            <h3 className="text-xs font-semibold text-[var(--df-muted)] mb-2">Update status</h3>
            <div className="grid grid-cols-3 gap-2">
              {ALL_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateStatus(order.id, st)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors ${
                    order.status === st
                      ? 'bg-[var(--df-accent)] text-[var(--df-accent-fg)] border-[var(--df-accent)]'
                      : 'bg-[var(--df-bg)] text-[var(--df-muted)] border-[var(--df-border)] hover:text-[var(--df-text)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[var(--df-border)] flex flex-col gap-2.5">
          {nextStatus && (
            <button
              type="button"
              onClick={() => onUpdateStatus(order.id, nextStatus)}
              className="w-full py-2.5 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-sm font-semibold transition-colors"
            >
              Mark as {nextStatus}
            </button>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] text-xs font-semibold text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print receipt
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete(order.id);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Hidden Printable Receipt */}
        <div className="hidden print-area">
          <div className="w-[320px] font-mono text-xs text-black space-y-3">
            <div className="text-center border-b border-dashed border-black pb-3">
              <div className="text-base font-bold">{settings.name}</div>
              <div>{settings.branch}</div>
              <div>{settings.address}</div>
              <div>{settings.phone}</div>
            </div>
            <div className="space-y-0.5">
              <div>Order: #{order.orderNumber}</div>
              <div>Guest: {order.customerName}</div>
              <div>Type: {order.orderType}{order.tableNumber ? ` (${order.tableNumber})` : ''}</div>
              <div>Date: {new Date(order.createdAt).toLocaleString()}</div>
            </div>
            <div className="border-y border-dashed border-black py-2 space-y-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.quantity}x {item.name}</span>
                  <span>{formatMoney(item.unitPrice * item.quantity, settings.currencySymbol)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(order.subtotal, settings.currencySymbol)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatMoney(order.tax, settings.currencySymbol)}</span></div>
              {order.discount > 0 && (
                <div className="flex justify-between"><span>Discount</span><span>-{formatMoney(order.discount, settings.currencySymbol)}</span></div>
              )}
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-black">
                <span>Total</span>
                <span>{formatMoney(order.total, settings.currencySymbol)}</span>
              </div>
            </div>
            <div className="text-center pt-2 text-[10px]">
              Payment: {order.paymentMethod}<br />
              Thank you for dining with us!<br />
              Powered by NYM TECH
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
