import { useMemo, useState } from 'react';
import { Search, Download, Plus, ChevronRight } from 'lucide-react';
import { Order, OrderStatus, OrderType, RestaurantSettings } from '../../types/dineflow';
import { formatMoney, formatShortDateTime, getNextOrderStatus } from '../../lib/format';
import { OrderStatusText } from '../ui/StatusLabel';

interface OrdersViewProps {
  orders: Order[];
  settings: RestaurantSettings;
  onSelectOrder: (order: Order) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onOpenNewOrder: () => void;
  onExportCsv: () => void;
}

const STATUS_TABS: Array<'All' | OrderStatus> = [
  'All',
  'Pending',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

export function OrdersView({
  orders,
  settings,
  onSelectOrder,
  onUpdateStatus,
  onOpenNewOrder,
  onExportCsv,
}: OrdersViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | OrderType>('All');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: orders.length };
    for (const o of orders) {
      map[o.status] = (map[o.status] || 0) + 1;
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (typeFilter !== 'All' && o.orderType !== typeFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.tableNumber.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, typeFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Orders</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            Manage incoming QR menu, counter POS, and phone orders in real time.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-surface)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenNewOrder}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New order
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                statusFilter === tab
                  ? 'bg-[var(--df-accent)] text-[var(--df-accent-fg)]'
                  : 'text-[var(--df-muted)] hover:text-[var(--df-text)]'
              }`}
            >
              <span>{tab}</span>
              <span className="font-mono tabular-nums text-[11px] opacity-80">{counts[tab] || 0}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 lg:w-64">
            <Search className="w-4 h-4 text-[var(--df-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order, guest, dish..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-xs text-[var(--df-text)] placeholder:text-[var(--df-muted)] focus:outline-none focus:border-[var(--df-accent)]"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | OrderType)}
            className="px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-xs font-medium text-[var(--df-text)]"
          >
            <option value="All">All types</option>
            <option value="Dine-in">Dine-in</option>
            <option value="Takeaway">Takeaway</option>
            <option value="Delivery">Delivery</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <div className="text-sm font-semibold text-[var(--df-text)]">No matching orders</div>
            <p className="text-xs text-[var(--df-muted)] mt-1">
              Try clearing your filters or create a new order manually.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--df-border)] text-left text-xs text-[var(--df-muted)]">
                  <th className="py-3 px-5 font-medium">Order</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Type & source</th>
                  <th className="py-3 px-4 font-medium">Items</th>
                  <th className="py-3 px-4 font-medium">Placed</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--df-border)]">
                {filtered.map((order) => {
                  const next = getNextOrderStatus(order.status);
                  const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);
                  return (
                    <tr
                      key={order.id}
                      onClick={() => onSelectOrder(order)}
                      className="hover:bg-[var(--df-surface-2)]/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[var(--df-accent)] whitespace-nowrap">
                        #{order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-[var(--df-text)]">{order.customerName}</div>
                        <div className="text-[11px] font-mono text-[var(--df-muted)]">{order.phone || '—'}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--df-muted)] whitespace-nowrap">
                        <div className="text-[var(--df-text)]">
                          {order.orderType}
                          {order.tableNumber ? ` · ${order.tableNumber}` : ''}
                        </div>
                        <div className="text-[11px]">{order.source}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--df-muted)] max-w-[200px] truncate">
                        {totalQty} item{totalQty === 1 ? '' : 's'} · {order.items.map((i) => i.name).join(', ')}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-[var(--df-muted)] whitespace-nowrap">
                        {formatShortDateTime(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="font-mono tabular-nums font-semibold text-[var(--df-text)]">
                          {formatMoney(order.total, settings.currencySymbol)}
                        </div>
                        <div className="text-[11px] text-[var(--df-muted)]">{order.paymentMethod}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <OrderStatusText status={order.status} />
                      </td>
                      <td
                        className="py-3.5 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {next ? (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(order.id, next)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--df-border)] bg-[var(--df-bg)] hover:border-[var(--df-accent)] hover:text-[var(--df-accent)] text-xs font-medium text-[var(--df-text)] transition-colors"
                          >
                            {next === 'Preparing' ? 'Start' : next === 'Ready' ? 'Ready' : 'Complete'}
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectOrder(order)}
                            className="text-xs font-medium text-[var(--df-muted)] hover:text-[var(--df-text)]"
                          >
                            Details
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
