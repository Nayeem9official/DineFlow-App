import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Download } from 'lucide-react';
import { Order, RestaurantSettings } from '../../types/dineflow';
import { formatMoney } from '../../lib/format';

interface ReportsViewProps {
  orders: Order[];
  settings: RestaurantSettings;
  onExportCsv: () => void;
}

const PIE_COLORS = ['#8fc7a5', '#d9a85d', '#75a9d8'];

export function ReportsView({ orders, settings, onExportCsv }: ReportsViewProps) {
  const isDark = settings.theme === 'dark';

  const summary = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Cancelled');
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length;
    const totalRevenue = valid.reduce((s, o) => s + o.total, 0);
    const totalItems = valid.reduce((s, o) => s + o.items.reduce((a, b) => a + b.quantity, 0), 0);
    const avgOrder = valid.length ? totalRevenue / valid.length : 0;
    return {
      totalRevenue,
      validCount: valid.length,
      cancelled,
      totalItems,
      avgOrder,
    };
  }, [orders]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      for (const item of o.items) {
        map.set(item.category, (map.get(item.category) || 0) + item.unitPrice * item.quantity);
      }
    }
    return Array.from(map.entries())
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  const byType = useMemo(() => {
    const counts = { 'Dine-in': 0, Takeaway: 0, Delivery: 0 };
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      counts[o.orderType] += 1;
    }
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [orders]);

  const topDishes = useMemo(() => {
    const map = new Map<string, { name: string; category: string; qty: number; revenue: number }>();
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      for (const i of o.items) {
        const existing = map.get(i.name);
        if (existing) {
          existing.qty += i.quantity;
          existing.revenue += i.unitPrice * i.quantity;
        } else {
          map.set(i.name, {
            name: i.name,
            category: i.category,
            qty: i.quantity,
            revenue: i.unitPrice * i.quantity,
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  const byPayment = useMemo(() => {
    const map = new Map<string, { method: string; count: number; total: number }>();
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      const cur = map.get(o.paymentMethod) || { method: o.paymentMethod, count: 0, total: 0 };
      cur.count += 1;
      cur.total += o.total;
      map.set(o.paymentMethod, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Reports</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            Live revenue breakdown across categories, dining channels, and payment methods.
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-surface)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)] self-start sm:self-auto whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Export full CSV
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Cumulative sales</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">
            {formatMoney(summary.totalRevenue, settings.currencySymbol)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Valid orders</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">
            {summary.validCount}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Items sold</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">
            {summary.totalItems}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Avg ticket value</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">
            {formatMoney(summary.avgOrder, settings.currencySymbol)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5">
        <section className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <h2 className="text-base font-bold text-[var(--df-text)] mb-4">Revenue by category</h2>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#2a3930' : '#dce4dd'} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#92a397' : '#5d6d62', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#92a397' : '#5d6d62', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#19231d' : '#ffffff',
                    borderColor: isDark ? '#2a3930' : '#dce4dd',
                    borderRadius: '8px',
                    color: isDark ? '#edf3ee' : '#162119',
                    fontSize: '12px',
                  }}
                  formatter={(v: unknown) => [formatMoney(Number(v), settings.currencySymbol), 'Revenue']}
                />
                <Bar dataKey="revenue" fill={isDark ? '#8fc7a5' : '#2f7d4d'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] flex flex-col">
          <h2 className="text-base font-bold text-[var(--df-text)] mb-4">Order channels</h2>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byType}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {byType.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#19231d' : '#ffffff',
                    borderColor: isDark ? '#2a3930' : '#dce4dd',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-auto pt-2 text-xs">
            {byType.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-2 text-[var(--df-muted)]">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                <span>{item.name}</span>
                <span className="font-mono tabular-nums font-semibold text-[var(--df-text)]">{item.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5">
        <section className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--df-border)]">
            <h2 className="text-base font-bold text-[var(--df-text)]">Top performing dishes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--df-border)] text-left text-xs text-[var(--df-muted)]">
                  <th className="py-3 px-5 font-medium">Dish</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium text-right">Qty</th>
                  <th className="py-3 px-5 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--df-border)]">
                {topDishes.map((d) => (
                  <tr key={d.name}>
                    <td className="py-3 px-5 font-medium text-[var(--df-text)]">{d.name}</td>
                    <td className="py-3 px-4 text-xs text-[var(--df-muted)]">{d.category}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--df-muted)]">{d.qty}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-[var(--df-text)]">
                      {formatMoney(d.revenue, settings.currencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--df-border)]">
            <h2 className="text-base font-bold text-[var(--df-text)]">Payment summary</h2>
          </div>
          <div className="divide-y divide-[var(--df-border)]">
            {byPayment.map((p) => (
              <div key={p.method} className="px-5 py-3.5 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-[var(--df-text)]">{p.method}</div>
                  <div className="text-xs text-[var(--df-muted)] tabular-nums">{p.count} orders</div>
                </div>
                <div className="font-mono tabular-nums font-semibold text-[var(--df-text)]">
                  {formatMoney(p.total, settings.currencySymbol)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
