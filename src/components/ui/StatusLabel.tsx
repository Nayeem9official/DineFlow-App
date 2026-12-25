import { OrderStatus, TableStatus } from '../../types/dineflow';

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: 'text-sky-600 dark:text-sky-300',
  Preparing: 'text-amber-600 dark:text-amber-300',
  Ready: 'text-emerald-600 dark:text-emerald-300',
  Completed: 'text-[var(--df-muted)]',
  Cancelled: 'text-rose-600 dark:text-rose-400',
};

const TABLE_STATUS_STYLES: Record<TableStatus, string> = {
  Available: 'text-emerald-600 dark:text-emerald-300',
  Occupied: 'text-amber-600 dark:text-amber-300',
  Reserved: 'text-sky-600 dark:text-sky-300',
};

export function OrderStatusText({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex items-center text-xs font-semibold whitespace-nowrap ${ORDER_STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export function TableStatusText({ status }: { status: TableStatus }) {
  return (
    <span className={`inline-flex items-center text-xs font-semibold whitespace-nowrap ${TABLE_STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
