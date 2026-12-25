import { useState, useMemo, useEffect } from 'react';
import { X, Plus, Minus, Search } from 'lucide-react';
import { DiningTable, MenuItem, Order, OrderItem, OrderType, RestaurantSettings } from '../../types/dineflow';
import { formatMoney } from '../../lib/format';
import { CreateOrderInput } from '../../store/useDineFlowStore';
import { DishThumbnail } from '../ui/DishThumbnail';

interface OrderBuilderModalProps {
  open: boolean;
  initialTable?: string;
  menu: MenuItem[];
  tables: DiningTable[];
  settings: RestaurantSettings;
  onClose: () => void;
  onSubmit: (input: CreateOrderInput) => Order;
}

export function OrderBuilderModal({
  open,
  initialTable = '',
  menu,
  tables,
  settings,
  onClose,
  onSubmit,
}: OrderBuilderModalProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderType>(initialTable ? 'Dine-in' : 'Dine-in');
  const [tableNumber, setTableNumber] = useState(initialTable);
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Cash');
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setTableNumber(initialTable || tables.find((t) => t.status === 'Available')?.code || 'T01');
      if (initialTable) setOrderType('Dine-in');
    }
  }, [open, initialTable, tables]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(menu.map((m) => m.category)))],
    [menu]
  );

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((item) => {
      if (!item.available) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [menu, category, search]);

  const cartItems: OrderItem[] = useMemo(
    () =>
      menu
        .filter((m) => (quantities[m.id] || 0) > 0)
        .map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          unitPrice: m.price,
          quantity: quantities[m.id],
        })),
    [menu, quantities]
  );

  const subtotal = cartItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const tax = Math.round(subtotal * (settings.taxRate / 100));
  const serviceCharge = Math.round(subtotal * (settings.serviceChargeRate / 100));
  const discNum = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal + tax + serviceCharge - discNum);

  if (!open) return null;

  const adjustQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    onSubmit({
      customerName: customerName.trim() || 'Walk-in guest',
      phone: phone.trim() || 'Walk-in',
      orderType,
      tableNumber: orderType === 'Dine-in' ? tableNumber : '',
      notes,
      items: cartItems,
      discount: discNum,
      source: 'POS Counter',
      paymentMethod,
    });
    setQuantities({});
    setCustomerName('');
    setPhone('');
    setNotes('');
    setDiscount('0');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-5xl max-h-[92vh] bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--df-border)] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--df-text)]">Create new order</h2>
            <p className="text-xs text-[var(--df-muted)] mt-0.5">
              Select dishes and submit straight to the kitchen display.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_340px] min-h-0 overflow-y-auto lg:overflow-hidden">
          {/* Left: Dish Picker */}
          <div className="p-5 flex flex-col min-h-0 lg:overflow-y-auto border-b lg:border-b-0 lg:border-r border-[var(--df-border)]">
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--df-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search menu items..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--df-surface-2)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-muted)] focus:outline-none focus:border-[var(--df-accent)]"
                />
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      category === cat
                        ? 'bg-[var(--df-accent)] text-[var(--df-accent-fg)]'
                        : 'bg-[var(--df-surface-2)] text-[var(--df-muted)] hover:text-[var(--df-text)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMenu.map((item) => {
                const qty = quantities[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                      qty > 0
                        ? 'border-[var(--df-accent)] bg-[var(--df-accent-soft)]'
                        : 'border-[var(--df-border)] bg-[var(--df-bg)]'
                    }`}
                  >
                    <DishThumbnail item={item} compact className="w-12 h-12 rounded-md shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-[var(--df-text)] truncate">{item.name}</div>
                      <div className="text-xs text-[var(--df-muted)] font-mono tabular-nums mt-0.5">
                        {formatMoney(item.price, settings.currencySymbol)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {qty > 0 ? (
                        <>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, -1)}
                            className="w-7 h-7 rounded-md border border-[var(--df-border)] bg-[var(--df-surface)] flex items-center justify-center text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
                            aria-label={`Remove one ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-mono tabular-nums font-semibold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, 1)}
                            className="w-7 h-7 rounded-md bg-[var(--df-accent)] text-[var(--df-accent-fg)] flex items-center justify-center"
                            aria-label={`Add one ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => adjustQty(item.id, 1)}
                          className="w-8 h-8 rounded-md bg-[var(--df-surface-2)] hover:bg-[var(--df-accent)] hover:text-[var(--df-accent-fg)] text-[var(--df-text)] flex items-center justify-center transition-colors"
                          aria-label={`Add ${item.name}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Order Details */}
          <div className="p-5 flex flex-col gap-3.5 lg:overflow-y-auto bg-[var(--df-bg)]/50">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Order type</label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as OrderType)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                >
                  <option value="Dine-in">Dine-in</option>
                  <option value="Takeaway">Takeaway</option>
                  <option value="Delivery">Delivery</option>
                </select>
              </div>
              {orderType === 'Dine-in' ? (
                <div>
                  <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Table</label>
                  <select
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.code}>
                        {t.code} ({t.seats} seats · {t.status})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Payment</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as Order['paymentMethod'])}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="bKash / Nagad">bKash / Nagad</option>
                    <option value="Unpaid">Unpaid</option>
                  </select>
                </div>
              )}
            </div>

            {orderType === 'Dine-in' && (
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Payment method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as Order['paymentMethod'])}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="bKash / Nagad">bKash / Nagad</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Guest name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Walk-in guest"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-muted)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Phone (optional)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-muted)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Kitchen notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Allergies, spice level, timing..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-muted)] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">
                Discount ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm font-mono tabular-nums text-[var(--df-text)]"
              />
            </div>

            {/* Summary */}
            <div className="mt-auto pt-3 border-t border-[var(--df-border)] space-y-1.5 text-xs">
              <div className="flex justify-between text-[var(--df-muted)]">
                <span>Items ({cartItems.reduce((s, i) => s + i.quantity, 0)})</span>
                <span className="font-mono tabular-nums">{formatMoney(subtotal, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between text-[var(--df-muted)]">
                <span>Tax ({settings.taxRate}%)</span>
                <span className="font-mono tabular-nums">{formatMoney(tax, settings.currencySymbol)}</span>
              </div>
              {serviceCharge > 0 && (
                <div className="flex justify-between text-[var(--df-muted)]">
                  <span>Service ({settings.serviceChargeRate}%)</span>
                  <span className="font-mono tabular-nums">{formatMoney(serviceCharge, settings.currencySymbol)}</span>
                </div>
              )}
              {discNum > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-300">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">-{formatMoney(discNum, settings.currencySymbol)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[var(--df-text)] pt-2 border-t border-[var(--df-border)]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatMoney(total, settings.currencySymbol)}</span>
              </div>
              <button
                type="submit"
                disabled={cartItems.length === 0}
                className="w-full mt-3 py-2.5 px-4 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed text-[var(--df-accent-fg)] text-sm font-semibold transition-colors"
              >
                Place order
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
