import { Order, OrderStatus, CustomerSummary, OrderType } from '../types/dineflow';

export function formatMoney(amount: number, symbol = '৳'): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${symbol} ${num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function formatShortDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function getElapsedMinutes(iso: string): number {
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / 60_000));
}

export function formatElapsed(iso: string): string {
  const mins = getElapsedMinutes(iso);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hrs}h ${rem}m ago` : `${hrs}h ago`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function csvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getNextOrderStatus(status: OrderStatus): OrderStatus | null {
  switch (status) {
    case 'Pending':
      return 'Preparing';
    case 'Preparing':
      return 'Ready';
    case 'Ready':
      return 'Completed';
    default:
      return null;
  }
}

export function aggregateCustomers(orders: Order[]): CustomerSummary[] {
  const map = new Map<string, {
    key: string;
    name: string;
    phone: string;
    orders: Order[];
    typeCounts: Record<OrderType, number>;
  }>();

  for (const order of orders) {
    const cleanPhone = order.phone.replace(/\D/g, '');
    const key = cleanPhone || order.customerName.trim().toLowerCase() || order.id;
    const existing = map.get(key);
    if (existing) {
      existing.orders.push(order);
      existing.typeCounts[order.orderType] = (existing.typeCounts[order.orderType] || 0) + 1;
      if (new Date(order.createdAt) > new Date(existing.orders[0].createdAt)) {
        existing.name = order.customerName;
      }
    } else {
      map.set(key, {
        key,
        name: order.customerName,
        phone: order.phone,
        orders: [order],
        typeCounts: {
          'Dine-in': order.orderType === 'Dine-in' ? 1 : 0,
          Takeaway: order.orderType === 'Takeaway' ? 1 : 0,
          Delivery: order.orderType === 'Delivery' ? 1 : 0,
        },
      });
    }
  }

  return Array.from(map.values())
    .map((entry) => {
      const sorted = [...entry.orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      const validOrders = sorted.filter((o) => o.status !== 'Cancelled');
      const totalSpent = validOrders.reduce((s, o) => s + o.total, 0);
      const favoriteType = (Object.entries(entry.typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
        'Dine-in') as OrderType;
      return {
        key: entry.key,
        name: entry.name,
        phone: entry.phone,
        orderCount: sorted.length,
        totalSpent,
        lastOrderAt: sorted[0]?.createdAt ?? new Date().toISOString(),
        favoriteType,
        orders: sorted,
      };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent);
}

export function playKitchenChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio errors if autoplay policy blocks it
  }
}
