import { useMemo, useState } from 'react';
import { Search, Download, X } from 'lucide-react';
import { CustomerSummary, Order, RestaurantSettings } from '../../types/dineflow';
import {
  aggregateCustomers,
  csvCell,
  downloadFile,
  formatMoney,
  formatShortDateTime,
  getInitials,
} from '../../lib/format';
import { OrderStatusText } from '../ui/StatusLabel';

interface CustomersViewProps {
  orders: Order[];
  settings: RestaurantSettings;
  onSelectOrder: (order: Order) => void;
}

export function CustomersView({ orders, settings, onSelectOrder }: CustomersViewProps) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CustomerSummary | null>(null);

  const customers = useMemo(() => aggregateCustomers(orders), [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.favoriteType.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const handleExport = () => {
    const header = ['Name', 'Phone', 'Orders', `Total Spent (${settings.currencyCode})`, 'Preferred Type', 'Last Order'];
    const rows = customers.map((c) => [
      c.name,
      c.phone,
      c.orderCount,
      c.totalSpent,
      c.favoriteType,
      new Date(c.lastOrderAt).toLocaleString(),
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    downloadFile('dineflow-customers.csv', csv, 'text/csv;charset=utf-8;');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Customers</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            {customers.length} guests automatically grouped from order history.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="relative w-56 sm:w-64">
            <Search className="w-4 h-4 text-[var(--df-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest or phone..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-xs text-[var(--df-text)] placeholder:text-[var(--df-muted)] focus:outline-none focus:border-[var(--df-accent)]"
            />
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-surface)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-[var(--df-muted)]">
            No guests match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--df-border)] text-left text-xs text-[var(--df-muted)]">
                  <th className="py-3 px-5 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Phone</th>
                  <th className="py-3 px-4 font-medium">Preferred</th>
                  <th className="py-3 px-4 font-medium text-right">Orders</th>
                  <th className="py-3 px-4 font-medium text-right">Lifetime spend</th>
                  <th className="py-3 px-5 font-medium text-right">Last visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--df-border)]">
                {filtered.map((customer) => (
                  <tr
                    key={customer.key}
                    onClick={() => setSelected(customer)}
                    className="hover:bg-[var(--df-surface-2)]/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[var(--df-surface-2)] text-[var(--df-text)] text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(customer.name)}
                        </span>
                        <span className="font-semibold text-[var(--df-text)]">{customer.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[var(--df-muted)] whitespace-nowrap">
                      {customer.phone || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[var(--df-muted)] whitespace-nowrap">
                      {customer.favoriteType}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--df-text)] whitespace-nowrap">
                      {customer.orderCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[var(--df-text)] whitespace-nowrap">
                      {formatMoney(customer.totalSpent, settings.currencySymbol)}
                    </td>
                    <td className="py-3.5 px-5 text-right text-xs font-mono tabular-nums text-[var(--df-muted)] whitespace-nowrap">
                      {formatShortDateTime(customer.lastOrderAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer History Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSelected(null)} />
          <aside className="relative z-10 w-full max-w-md bg-[var(--df-surface)] border-l border-[var(--df-border)] h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[var(--df-border)] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[var(--df-text)]">{selected.name}</h2>
                <p className="text-xs font-mono text-[var(--df-muted)]">{selected.phone || 'No phone recorded'}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-4 grid grid-cols-2 gap-4 border-b border-[var(--df-border)] text-xs">
              <div>
                <div className="text-[var(--df-muted)]">Orders placed</div>
                <div className="text-xl font-extrabold font-mono tabular-nums mt-1">{selected.orderCount}</div>
              </div>
              <div>
                <div className="text-[var(--df-muted)]">Total spent</div>
                <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
                  {formatMoney(selected.totalSpent, settings.currencySymbol)}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[var(--df-border)]">
              {selected.orders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    onSelectOrder(o);
                  }}
                  className="w-full py-3.5 text-left hover:opacity-80 transition-opacity"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--df-accent)]">
                      #{o.orderNumber}
                    </span>
                    <OrderStatusText status={o.status} />
                  </div>
                  <div className="text-xs text-[var(--df-muted)] mt-1 truncate">
                    {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1.5">
                    <span className="text-[var(--df-muted)] font-mono tabular-nums">
                      {formatShortDateTime(o.createdAt)}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[var(--df-text)]">
                      {formatMoney(o.total, settings.currencySymbol)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
