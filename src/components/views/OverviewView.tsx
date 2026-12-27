import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download, ArrowUpRight } from 'lucide-react';
import { AppView, DiningTable, MenuItem, Order, RestaurantSettings, StaffMember } from '../../types/dineflow';
import { formatMoney, formatShortTime, getInitials } from '../../lib/format';
import { DishThumbnail } from '../ui/DishThumbnail';
import { OrderStatusText } from '../ui/StatusLabel';

interface OverviewViewProps {
  orders: Order[];
  menu: MenuItem[];
  tables: DiningTable[];
  settings: RestaurantSettings;
  activeStaff: StaffMember;
  onNavigate: (view: AppView) => void;
  onSelectOrder: (order: Order) => void;
  onExportCsv: () => void;
}

type Period = 'week' | 'month' | 'year';

export function OverviewView({
  orders,
  menu,
  tables,
  settings,
  activeStaff,
  onNavigate,
  onSelectOrder,
  onExportCsv,
}: OverviewViewProps) {
  const [period, setPeriod] = useState<Period>('week');

  const todayStats = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
    const todayOrders = nonCancelled.filter((o) => new Date(o.createdAt) >= startOfToday);
    const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
    const totalCount = todayOrders.length;
    const avgOrder = totalCount > 0 ? revenue / totalCount : 0;
    const occupiedTables = tables.filter((t) => t.status === 'Occupied').length;
    const occupancy = tables.length > 0 ? Math.round((occupiedTables / tables.length) * 100) : 0;
    return {
      revenue,
      totalCount,
      avgOrder,
      occupancy,
      occupiedTables,
      activeCount: orders.filter((o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready').length,
    };
  }, [orders, tables]);

  const chartSeries = useMemo(() => {
    const todayRev = todayStats.revenue;
    if (period === 'week') {
      return [
        { label: 'Mon', revenue: 18400 },
        { label: 'Tue', revenue: 21200 },
        { label: 'Wed', revenue: 19650 },
        { label: 'Thu', revenue: 24800 },
        { label: 'Fri', revenue: 31400 },
        { label: 'Sat', revenue: 34200 },
        { label: 'Today', revenue: Math.max(todayRev, 0) },
      ];
    }
    if (period === 'month') {
      return [
        { label: 'Wk 1', revenue: 142000 },
        { label: 'Wk 2', revenue: 158500 },
        { label: 'Wk 3', revenue: 169200 },
        { label: 'Wk 4', revenue: 174000 + todayRev },
      ];
    }
    return [
      { label: 'Q1', revenue: 482000 },
      { label: 'Q2', revenue: 546000 },
      { label: 'Q3', revenue: 612000 },
      { label: 'Q4', revenue: 668000 + todayRev },
    ];
  }, [period, todayStats.revenue]);

  const periodTotal = chartSeries.reduce((s, d) => s + d.revenue, 0);

  const popularItems = useMemo(() => {
    const counts = new Map<string, number>();
    for (const order of orders) {
      if (order.status === 'Cancelled') continue;
      for (const item of order.items) {
        counts.set(item.id, (counts.get(item.id) || 0) + item.quantity);
      }
    }
    return [...menu]
      .map((item) => ({ item, count: counts.get(item.id) || 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [orders, menu]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  const firstName = activeStaff.name.split(' ')[0];
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const isDark = settings.theme === 'dark';

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--df-muted)] mb-1">{dateLabel}</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--df-text)]">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            Live snapshot of {settings.name} · {todayStats.activeCount} active tickets in queue.
          </p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-surface)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          Export report
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs font-medium text-[var(--df-muted)]">Today's revenue</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums tracking-tight text-[var(--df-text)] mt-2">
            {formatMoney(todayStats.revenue, settings.currencySymbol)}
          </div>
          <div className="text-xs text-[var(--df-muted)] mt-2">Excludes cancelled orders</div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs font-medium text-[var(--df-muted)]">Orders today</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums tracking-tight text-[var(--df-text)] mt-2">
            {todayStats.totalCount}
          </div>
          <div className="text-xs text-[var(--df-accent)] font-medium mt-2">
            {todayStats.activeCount} active now
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs font-medium text-[var(--df-muted)]">Average order value</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums tracking-tight text-[var(--df-text)] mt-2">
            {formatMoney(todayStats.avgOrder, settings.currencySymbol)}
          </div>
          <div className="text-xs text-[var(--df-muted)] mt-2">Per non-cancelled ticket</div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs font-medium text-[var(--df-muted)]">Table occupancy</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums tracking-tight text-[var(--df-text)] mt-2">
            {todayStats.occupancy}%
          </div>
          <div className="text-xs text-[var(--df-muted)] mt-2">
            {todayStats.occupiedTables} of {tables.length} tables occupied
          </div>
        </div>
      </div>

      {/* Main Split: Revenue Chart + Popular Items */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5 items-stretch">
        <section className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[var(--df-text)]">Revenue overview</h2>
              <div className="text-xl font-extrabold font-mono tabular-nums text-[var(--df-text)] mt-1">
                {formatMoney(periodTotal, settings.currencySymbol)}
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--df-surface-2)] self-start sm:self-auto">
              {(['week', 'month', 'year'] as Period[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                    period === p
                      ? 'bg-[var(--df-surface)] text-[var(--df-text)] shadow-xs'
                      : 'text-[var(--df-muted)] hover:text-[var(--df-text)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[240px] w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="dfRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#8fc7a5' : '#2f7d4d'} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={isDark ? '#8fc7a5' : '#2f7d4d'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#2a3930' : '#dce4dd'}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#92a397' : '#5d6d62', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#92a397' : '#5d6d62', fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#19231d' : '#ffffff',
                    borderColor: isDark ? '#2a3930' : '#dce4dd',
                    borderRadius: '8px',
                    color: isDark ? '#edf3ee' : '#162119',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [
                    formatMoney(Number(value), settings.currencySymbol),
                    'Revenue',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={isDark ? '#8fc7a5' : '#2f7d4d'}
                  strokeWidth={2.5}
                  fill="url(#dfRevenueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-[var(--df-text)]">Popular items</h2>
              <p className="text-xs text-[var(--df-muted)] mt-0.5">Ranked by ordered quantity</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--df-accent)] hover:underline whitespace-nowrap"
            >
              View menu
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[var(--df-border)] flex-1">
            {popularItems.map(({ item, count }) => (
              <div key={item.id} className="py-3 flex items-center gap-3">
                <DishThumbnail item={item} compact className="w-11 h-11 rounded-lg shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[var(--df-text)] truncate">{item.name}</div>
                  <div className="text-xs text-[var(--df-muted)] tabular-nums mt-0.5">
                    {item.category} · {count} ordered
                  </div>
                </div>
                <div className="text-sm font-mono tabular-nums font-semibold text-[var(--df-text)] shrink-0">
                  {formatMoney(item.price, settings.currencySymbol)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Orders */}
      <section className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--df-border)] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--df-text)]">Recent orders</h2>
            <p className="text-xs text-[var(--df-muted)] mt-0.5">Select any order to inspect or update status</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--df-accent)] hover:underline whitespace-nowrap"
          >
            All orders
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile list layout (prevents horizontal clipping on narrow screens) */}
        <div className="md:hidden divide-y divide-[var(--df-border)]">
          {recentOrders.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => onSelectOrder(order)}
              className="w-full px-4 py-3.5 text-left hover:bg-[var(--df-surface-2)]/60 active:bg-[var(--df-surface-2)] transition-colors flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--df-accent)]">
                  #{order.orderNumber}
                </span>
                <OrderStatusText status={order.status} />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[var(--df-surface-2)] text-[var(--df-text)] text-[10px] font-bold flex items-center justify-center shrink-0">
                    {getInitials(order.customerName)}
                  </span>
                  <span className="font-medium text-sm text-[var(--df-text)] truncate">
                    {order.customerName}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--df-text)] shrink-0">
                  {formatMoney(order.total, settings.currencySymbol)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-[var(--df-muted)] pl-9">
                <span className="truncate">
                  {order.orderType}
                  {order.tableNumber ? ` · ${order.tableNumber}` : ''}
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {formatShortTime(order.createdAt)}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Tablet & Desktop full table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--df-border)] text-left text-xs text-[var(--df-muted)]">
                <th className="py-3 px-4 lg:px-5 font-medium">Order</th>
                <th className="py-3 px-3 lg:px-4 font-medium">Customer</th>
                <th className="py-3 px-3 lg:px-4 font-medium">Type</th>
                <th className="py-3 px-3 lg:px-4 font-medium">Time</th>
                <th className="py-3 px-3 lg:px-4 font-medium text-right">Amount</th>
                <th className="py-3 px-4 lg:px-5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--df-border)]">
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => onSelectOrder(order)}
                  className="hover:bg-[var(--df-surface-2)]/60 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 lg:px-5 font-mono text-xs font-semibold text-[var(--df-accent)] whitespace-nowrap">
                    #{order.orderNumber}
                  </td>
                  <td className="py-3 px-3 lg:px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-[var(--df-surface-2)] text-[var(--df-text)] text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(order.customerName)}
                      </span>
                      <span className="font-medium text-[var(--df-text)]">{order.customerName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 lg:px-4 text-xs text-[var(--df-muted)] whitespace-nowrap">
                    {order.orderType}
                    {order.tableNumber ? ` · ${order.tableNumber}` : ''}
                  </td>
                  <td className="py-3 px-3 lg:px-4 text-xs font-mono tabular-nums text-[var(--df-muted)] whitespace-nowrap">
                    {formatShortTime(order.createdAt)}
                  </td>
                  <td className="py-3 px-3 lg:px-4 text-right font-mono tabular-nums font-semibold text-[var(--df-text)] whitespace-nowrap">
                    {formatMoney(order.total, settings.currencySymbol)}
                  </td>
                  <td className="py-3 px-4 lg:px-5 text-right whitespace-nowrap">
                    <OrderStatusText status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
