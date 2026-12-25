import { useState, useEffect, useCallback, useRef } from 'react';
import {
  DineFlowState,
  MenuItem,
  DiningTable,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  RestaurantSettings,
  StaffMember,
  TableStatus,
} from '../types/dineflow';
import { createInitialState } from '../data/seedData';
import { csvCell, downloadFile, getInitials, playKitchenChime } from '../lib/format';

const STORAGE_KEY = 'dineflow-unified-v1';
const CHANNEL_NAME = 'dineflow-live-sync';

function loadPersistedState(): DineFlowState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<DineFlowState>;
    const fallback = createInitialState();
    return {
      menu: Array.isArray(parsed.menu) && parsed.menu.length > 0 ? parsed.menu : fallback.menu,
      orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
      tables: Array.isArray(parsed.tables) ? parsed.tables : fallback.tables,
      staff: Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : fallback.staff,
      activeStaffId: parsed.activeStaffId || fallback.activeStaffId,
      settings: { ...fallback.settings, ...(parsed.settings || {}) },
      lastCustomerOrderId: parsed.lastCustomerOrderId ?? null,
    };
  } catch {
    return createInitialState();
  }
}

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  orderType: OrderType;
  tableNumber: string;
  notes: string;
  items: OrderItem[];
  discount?: number;
  source: Order['source'];
  paymentMethod?: Order['paymentMethod'];
  markAsLastCustomer?: boolean;
}

export function useDineFlowStore(onNotify?: (text: string, tone?: 'neutral' | 'success' | 'warning') => void) {
  const [state, setState] = useState<DineFlowState>(() => loadPersistedState());
  const channelRef = useRef<BroadcastChannel | null>(null);
  const lastOrderUndoRef = useRef<{ orderId: string; prevStatus: OrderStatus } | null>(null);
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  // Apply dark/light theme on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const commit = useCallback((updater: (prev: DineFlowState) => DineFlowState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      try {
        channelRef.current?.postMessage({ type: 'sync', payload: next });
      } catch {
        // Ignore channel errors
      }
      return next;
    });
  }, []);

  // Cross-tab real-time sync (QR customer menu tab <-> Admin & Kitchen Display tab)
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        if (event.data?.type === 'sync' && event.data.payload) {
          const incoming = event.data.payload as DineFlowState;
          setState((prev) => {
            if (incoming.orders.length > prev.orders.length && incoming.settings.kitchenSound) {
              playKitchenChime();
              const newest = incoming.orders[0];
              if (newest) {
                notifyRef.current?.(`New order #${newest.orderNumber} from ${newest.customerName}`, 'success');
              }
            }
            return incoming;
          });
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const incoming = JSON.parse(e.newValue) as DineFlowState;
          setState((prev) => {
            if (incoming.orders.length > prev.orders.length && incoming.settings.kitchenSound) {
              playKitchenChime();
            }
            return incoming;
          });
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      channelRef.current?.close();
      channelRef.current = null;
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    commit((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, [commit]);

  const updateSettings = useCallback(
    (patch: Partial<RestaurantSettings>) => {
      commit((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [commit]
  );

  // Order Actions
  const createOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const now = new Date().toISOString();
      const maxNum = state.orders.reduce((max, o) => {
        const m = o.orderNumber.match(/\d+/);
        return m ? Math.max(max, Number(m[0])) : max;
      }, 1052);
      const orderNumber = `DF-${maxNum + 1}`;
      const subtotal = input.items.reduce((s, item) => s + item.unitPrice * item.quantity, 0);
      const tax = Math.round(subtotal * (state.settings.taxRate / 100));
      const serviceCharge = Math.round(subtotal * (state.settings.serviceChargeRate / 100));
      const discount = Math.max(0, Number(input.discount || 0));
      const total = Math.max(0, subtotal + tax + serviceCharge - discount);

      const newOrder: Order = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderNumber,
        customerName: input.customerName.trim() || 'Walk-in guest',
        phone: input.phone.trim(),
        orderType: input.orderType,
        tableNumber: input.orderType === 'Dine-in' ? input.tableNumber.trim().toUpperCase() : '',
        notes: input.notes.trim(),
        items: input.items,
        subtotal,
        tax,
        serviceCharge,
        discount,
        total,
        status: 'Pending',
        source: input.source,
        paymentMethod: input.paymentMethod ?? (input.source === 'QR Menu' ? 'Unpaid' : 'Cash'),
        createdAt: now,
        updatedAt: now,
      };

      commit((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        tables:
          newOrder.orderType === 'Dine-in' && newOrder.tableNumber
            ? prev.tables.map((t) =>
                t.code.toUpperCase() === newOrder.tableNumber
                  ? { ...t, status: 'Occupied', guestName: newOrder.customerName }
                  : t
              )
            : prev.tables,
        lastCustomerOrderId: input.markAsLastCustomer ? newOrder.id : prev.lastCustomerOrderId,
      }));

      if (state.settings.kitchenSound) {
        playKitchenChime();
      }
      return newOrder;
    },
    [commit, state.orders, state.settings.kitchenSound, state.settings.serviceChargeRate, state.settings.taxRate]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const current = state.orders.find((o) => o.id === orderId);
      if (current) {
        lastOrderUndoRef.current = { orderId, prevStatus: current.status };
      }
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status, updatedAt: now } : o)),
        tables:
          current && current.tableNumber && (status === 'Completed' || status === 'Cancelled')
            ? prev.tables.map((t) => {
                if (t.code.toUpperCase() !== current.tableNumber.toUpperCase()) return t;
                const stillActive = prev.orders.some(
                  (o) =>
                    o.id !== orderId &&
                    o.tableNumber.toUpperCase() === t.code.toUpperCase() &&
                    (o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready')
                );
                return stillActive ? t : { ...t, status: 'Available', guestName: undefined };
              })
            : prev.tables,
      }));
    },
    [commit, state.orders]
  );

  const undoLastOrderStatus = useCallback(() => {
    const last = lastOrderUndoRef.current;
    if (!last) return false;
    lastOrderUndoRef.current = null;
    commit((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === last.orderId
          ? { ...o, status: last.prevStatus, updatedAt: new Date().toISOString() }
          : o
      ),
    }));
    return true;
  }, [commit]);

  const updateOrderPayment = useCallback(
    (orderId: string, paymentMethod: Order['paymentMethod']) => {
      commit((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, paymentMethod, updatedAt: new Date().toISOString() } : o
        ),
      }));
    },
    [commit]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      commit((prev) => ({
        ...prev,
        orders: prev.orders.filter((o) => o.id !== orderId),
      }));
    },
    [commit]
  );

  // Menu Actions
  const addMenuItem = useCallback(
    (item: Omit<MenuItem, 'id'>) => {
      const nextNum = state.menu.reduce((max, m) => {
        const match = m.id.match(/\d+/);
        return match ? Math.max(max, Number(match[0])) : max;
      }, 10);
      const created: MenuItem = {
        ...item,
        id: `DF-M${String(nextNum + 1).padStart(2, '0')}`,
      };
      commit((prev) => ({ ...prev, menu: [created, ...prev.menu] }));
      return created;
    },
    [commit, state.menu]
  );

  const updateMenuItem = useCallback(
    (id: string, patch: Partial<MenuItem>) => {
      commit((prev) => ({
        ...prev,
        menu: prev.menu.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },
    [commit]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        menu: prev.menu.filter((m) => m.id !== id),
      }));
    },
    [commit]
  );

  // Table Actions
  const addTable = useCallback(
    (input: Omit<DiningTable, 'id'>) => {
      const created: DiningTable = {
        ...input,
        id: `tb-${Date.now()}`,
        code: input.code.trim().toUpperCase(),
      };
      commit((prev) => ({ ...prev, tables: [...prev.tables, created] }));
      return created;
    },
    [commit]
  );

  const updateTable = useCallback(
    (id: string, patch: Partial<DiningTable>) => {
      commit((prev) => ({
        ...prev,
        tables: prev.tables.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
    },
    [commit]
  );

  const setTableStatus = useCallback(
    (id: string, status: TableStatus, guestName?: string, reservationTime?: string) => {
      commit((prev) => ({
        ...prev,
        tables: prev.tables.map((t) =>
          t.id === id
            ? {
                ...t,
                status,
                guestName: status === 'Available' ? undefined : guestName ?? t.guestName,
                reservationTime: status === 'Reserved' ? reservationTime ?? t.reservationTime : undefined,
              }
            : t
        ),
      }));
    },
    [commit]
  );

  const deleteTable = useCallback(
    (id: string) => {
      commit((prev) => ({ ...prev, tables: prev.tables.filter((t) => t.id !== id) }));
    },
    [commit]
  );

  // Staff Actions
  const setActiveStaff = useCallback(
    (staffId: string) => {
      commit((prev) => ({ ...prev, activeStaffId: staffId }));
    },
    [commit]
  );

  const addStaffMember = useCallback(
    (input: Omit<StaffMember, 'id' | 'initials'>) => {
      const member: StaffMember = {
        ...input,
        id: `st-${Date.now()}`,
        initials: getInitials(input.name),
      };
      commit((prev) => ({ ...prev, staff: [...prev.staff, member] }));
    },
    [commit]
  );

  const toggleStaffActive = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
      }));
    },
    [commit]
  );

  // Export & Backup
  const exportOrdersCsv = useCallback(() => {
    const header = [
      'Order Number',
      'Customer',
      'Phone',
      'Type',
      'Table',
      'Source',
      'Payment',
      'Status',
      'Items',
      `Total (${state.settings.currencyCode})`,
      'Created At',
    ];
    const rows = state.orders.map((o) => [
      o.orderNumber,
      o.customerName,
      o.phone,
      o.orderType,
      o.tableNumber || '-',
      o.source,
      o.paymentMethod,
      o.status,
      o.items.map((i) => `${i.quantity}x ${i.name}`).join('; '),
      o.total,
      new Date(o.createdAt).toLocaleString(),
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    downloadFile('dineflow-orders-report.csv', csv, 'text/csv;charset=utf-8;');
  }, [state.orders, state.settings.currencyCode]);

  const exportBackupJson = useCallback(() => {
    downloadFile(
      'dineflow-backup.json',
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8;'
    );
  }, [state]);

  const importBackupJson = useCallback(
    (raw: string): boolean => {
      try {
        const parsed = JSON.parse(raw) as Partial<DineFlowState>;
        if (!Array.isArray(parsed.menu) || !Array.isArray(parsed.orders) || !Array.isArray(parsed.tables)) {
          return false;
        }
        const fallback = createInitialState();
        commit(() => ({
          menu: parsed.menu!,
          orders: parsed.orders!,
          tables: parsed.tables!,
          staff: Array.isArray(parsed.staff) && parsed.staff.length ? parsed.staff : fallback.staff,
          activeStaffId: parsed.activeStaffId || fallback.activeStaffId,
          settings: { ...fallback.settings, ...(parsed.settings || {}) },
          lastCustomerOrderId: parsed.lastCustomerOrderId ?? null,
        }));
        return true;
      } catch {
        return false;
      }
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    commit(() => createInitialState());
  }, [commit]);

  const activeStaff =
    state.staff.find((s) => s.id === state.activeStaffId) || state.staff[0];

  return {
    state,
    activeStaff,
    hasUndoStatus: Boolean(lastOrderUndoRef.current),
    toggleTheme,
    updateSettings,
    createOrder,
    updateOrderStatus,
    undoLastOrderStatus,
    updateOrderPayment,
    deleteOrder,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    addTable,
    updateTable,
    setTableStatus,
    deleteTable,
    setActiveStaff,
    addStaffMember,
    toggleStaffActive,
    exportOrdersCsv,
    exportBackupJson,
    importBackupJson,
    resetDemoData,
  };
}
