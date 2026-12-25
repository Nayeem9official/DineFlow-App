import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  X,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import {
  MenuItem,
  Order,
  OrderItem,
  OrderType,
  RestaurantSettings,
} from '../../types/dineflow';
import { HERO_SPREAD_IMAGE } from '../../data/seedData';
import { formatMoney } from '../../lib/format';
import { CreateOrderInput } from '../../store/useDineFlowStore';
import { DishThumbnail } from '../ui/DishThumbnail';

interface CustomerMenuViewProps {
  menu: MenuItem[];
  orders: Order[];
  settings: RestaurantSettings;
  prefillTable?: string;
  lastCustomerOrderId: string | null;
  onPlaceOrder: (input: CreateOrderInput) => Order;
  onBackToAdmin: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'warning') => void;
}

export function CustomerMenuView({
  menu,
  orders,
  settings,
  prefillTable = '',
  lastCustomerOrderId,
  onPlaceOrder,
  onBackToAdmin,
  onNotify,
}: CustomerMenuViewProps) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [showTracker, setShowTracker] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderType>(prefillTable ? 'Dine-in' : 'Dine-in');
  const [tableNumber, setTableNumber] = useState(prefillTable || 'T04');
  const [notes, setNotes] = useState('');

  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const activeTrackedOrder = useMemo(() => {
    const id = confirmedOrderId || lastCustomerOrderId;
    if (!id) return null;
    return orders.find((o) => o.id === id) ?? null;
  }, [confirmedOrderId, lastCustomerOrderId, orders]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(menu.map((m) => m.category)))],
    [menu]
  );

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (!q) return true;
      return `${d.name} ${d.category} ${d.description}`.toLowerCase().includes(q);
    });
  }, [menu, category, search]);

  const cartEntries: OrderItem[] = useMemo(
    () =>
      menu
        .filter((m) => (cart[m.id] || 0) > 0)
        .map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          unitPrice: m.price,
          quantity: cart[m.id],
        })),
    [menu, cart]
  );

  const cartCount = cartEntries.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cartEntries.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const tax = Math.round(subtotal * (settings.taxRate / 100));
  const serviceCharge = Math.round(subtotal * (settings.serviceChargeRate / 100));
  const total = subtotal + tax + serviceCharge;

  const updateQty = (id: string, delta: number, dishName?: string) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      if (delta > 0 && dishName && !prev[id]) {
        onNotify(`${dishName} added to cart`, 'success');
      }
      return { ...prev, [id]: next };
    });
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartEntries.length === 0) return;
    if (!settings.storeOpen) {
      onNotify('Sorry, the kitchen is currently closed.', 'warning');
      return;
    }
    const created = onPlaceOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      orderType,
      tableNumber: orderType === 'Dine-in' ? tableNumber.trim().toUpperCase() : '',
      notes: notes.trim(),
      items: cartEntries,
      source: 'QR Menu',
      paymentMethod: 'Unpaid',
      markAsLastCustomer: true,
    });
    setCart({});
    setCheckoutOpen(false);
    setConfirmedOrderId(created.id);
    setShowTracker(true);
    setNotes('');
  };

  const trackerSteps = ['Pending', 'Preparing', 'Ready', 'Completed'] as const;
  const activeStepIdx = activeTrackedOrder
    ? trackerSteps.indexOf(activeTrackedOrder.status as typeof trackerSteps[number])
    : -1;

  return (
    <div className="min-h-screen bg-[var(--df-bg)] text-[var(--df-text)] flex flex-col">
      {/* Header — 3-zone contract */}
      <header className="sticky top-0 z-30 h-16 bg-[var(--df-sidebar)]/95 backdrop-blur border-b border-[var(--df-border)] px-4 sm:px-8 flex items-center justify-between gap-4">
        <span className="font-display font-extrabold text-lg tracking-tight text-[var(--df-text)] whitespace-nowrap shrink-0">
          {settings.name}
        </span>

        <div className="flex items-center gap-4 text-xs font-medium text-[var(--df-muted)]">
          <button
            type="button"
            onClick={onBackToAdmin}
            className="inline-flex items-center gap-1.5 hover:text-[var(--df-text)] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Staff console</span>
          </button>
          {activeTrackedOrder && (
            <button
              type="button"
              onClick={() => setShowTracker(true)}
              className="hidden sm:inline-flex items-center gap-1.5 text-[var(--df-accent)] hover:underline whitespace-nowrap shrink-0"
            >
              Track #{activeTrackedOrder.orderNumber}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Cart</span>
          <span className="font-mono tabular-nums font-bold">{cartCount}</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
        {/* Editorial Hero Banner */}
        <section className="relative rounded-2xl overflow-hidden border border-[var(--df-border)] min-h-[280px] sm:min-h-[340px] flex items-end">
          <img
            src={HERO_SPREAD_IMAGE}
            alt={`${settings.name} table spread`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
          <div className="relative z-10 p-6 sm:p-10 max-w-xl text-white">
            <div className="text-xs font-medium text-[#b9dfC5] mb-2">
              {settings.branch} · {prefillTable ? `Table ${prefillTable}` : settings.storeOpen ? 'Open now' : 'Currently closed'}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] [text-wrap:balance]">
              Freshly fired, served to your table.
            </h1>
            <p className="text-sm sm:text-base text-white/80 mt-3 leading-relaxed">
              {settings.tagline}. Browse the live kitchen menu and place your order directly.
            </p>
          </div>
        </section>

        {/* Active Live Order Banner */}
        {activeTrackedOrder && !showTracker && (
          <div className="p-4 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono font-semibold text-[var(--df-accent)]">
                Active order #{activeTrackedOrder.orderNumber} · {activeTrackedOrder.status}
              </div>
              <div className="text-xs text-[var(--df-muted)] mt-0.5">
                {activeTrackedOrder.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                {formatMoney(activeTrackedOrder.total, settings.currencySymbol)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowTracker(true)}
              className="text-xs font-semibold text-[var(--df-accent)] hover:underline self-start sm:self-auto whitespace-nowrap"
            >
              View live progress →
            </button>
          </div>
        )}

        {/* Menu Heading + Controls */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Explore the menu</h2>
              <p className="text-sm text-[var(--df-muted)] mt-1">
                Prices in {settings.currencyCode} ({settings.currencySymbol}). Live availability from our kitchen.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[var(--df-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-muted)] focus:outline-none focus:border-[var(--df-accent)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  category === cat
                    ? 'bg-[var(--df-accent)] text-[var(--df-accent-fg)]'
                    : 'bg-[var(--df-surface)] border border-[var(--df-border)] text-[var(--df-muted)] hover:text-[var(--df-text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Dishes Grid */}
          {filteredDishes.length === 0 ? (
            <div className="py-16 text-center text-sm text-[var(--df-muted)]">
              No dishes match your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDishes.map((dish) => {
                const qty = cart[dish.id] || 0;
                return (
                  <article
                    key={dish.id}
                    className="rounded-xl overflow-hidden bg-[var(--df-surface)] border border-[var(--df-border)] flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--df-surface-2)]">
                      <DishThumbnail item={dish} className="w-full h-full" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="text-[11px] font-medium text-[var(--df-muted)]">
                        {dish.category} · {dish.prepMinutes} min
                      </div>
                      <h3 className="text-base font-bold text-[var(--df-text)] mt-1">{dish.name}</h3>
                      <p className="text-xs text-[var(--df-muted)] leading-relaxed mt-1.5 flex-1">
                        {dish.description}
                      </p>

                      <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[var(--df-border)]">
                        <span className="text-base font-mono tabular-nums font-bold text-[var(--df-text)]">
                          {formatMoney(dish.price, settings.currencySymbol)}
                        </span>

                        {!dish.available ? (
                          <span className="text-xs font-semibold text-amber-600 dark:text-amber-300">
                            Sold out
                          </span>
                        ) : qty > 0 ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQty(dish.id, -1)}
                              className="w-8 h-8 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] flex items-center justify-center text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
                              aria-label={`Remove one ${dish.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-5 text-center font-mono tabular-nums text-sm font-bold">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(dish.id, 1)}
                              className="w-8 h-8 rounded-lg bg-[var(--df-accent)] text-[var(--df-accent-fg)] flex items-center justify-center"
                              aria-label={`Add one ${dish.name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateQty(dish.id, 1, dish.name)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[var(--df-border)] py-6 px-4 sm:px-8 mt-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--df-muted)]">
          <span>© 2026 {settings.name} · {settings.branch}</span>
          <span>Powered by <span className="font-semibold text-[var(--df-accent)]">NYM TECH</span></span>
        </div>
      </footer>

      {/* Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-full max-w-md bg-[var(--df-surface)] border-l border-[var(--df-border)] h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[var(--df-border)] flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--df-text)]">Your cart</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)]"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cartEntries.length === 0 ? (
                <div className="py-20 text-center text-sm text-[var(--df-muted)]">
                  Your cart is empty. Add a dish from the menu to start.
                </div>
              ) : (
                <div className="divide-y divide-[var(--df-border)]">
                  {cartEntries.map((item) => (
                    <div key={item.id} className="py-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[var(--df-text)]">{item.name}</div>
                        <div className="text-xs font-mono tabular-nums text-[var(--df-muted)] mt-0.5">
                          {formatMoney(item.unitPrice, settings.currencySymbol)} each
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="w-7 h-7 rounded-md border border-[var(--df-border)] flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center font-mono text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 rounded-md bg-[var(--df-accent)] text-[var(--df-accent-fg)] flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="font-mono tabular-nums font-semibold text-sm shrink-0">
                        {formatMoney(item.unitPrice * item.quantity, settings.currencySymbol)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[var(--df-border)] space-y-2 text-xs">
              <div className="flex justify-between text-[var(--df-muted)]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMoney(subtotal, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between text-[var(--df-muted)]">
                <span>Tax ({settings.taxRate}%)</span>
                <span className="font-mono tabular-nums">{formatMoney(tax, settings.currencySymbol)}</span>
              </div>
              {serviceCharge > 0 && (
                <div className="flex justify-between text-[var(--df-muted)]">
                  <span>Service charge ({settings.serviceChargeRate}%)</span>
                  <span className="font-mono tabular-nums">{formatMoney(serviceCharge, settings.currencySymbol)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[var(--df-text)] pt-2 border-t border-[var(--df-border)]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatMoney(total, settings.currencySymbol)}</span>
              </div>
              <button
                type="button"
                disabled={cartEntries.length === 0}
                onClick={() => {
                  setDrawerOpen(false);
                  setCheckoutOpen(true);
                }}
                className="w-full mt-3 py-3 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] disabled:opacity-40 text-[var(--df-accent-fg)] text-sm font-semibold"
              >
                Continue to checkout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCheckout}
            className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--df-text)]">Complete order</h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="p-1.5 text-[var(--df-muted)] hover:text-[var(--df-text)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Your name</label>
              <input
                type="text"
                required
                maxLength={60}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Phone number</label>
              <input
                type="tel"
                required
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Order type</label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as OrderType)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                >
                  <option value="Dine-in">Dine-in</option>
                  <option value="Takeaway">Takeaway</option>
                  <option value="Delivery">Delivery</option>
                </select>
              </div>
              {orderType === 'Dine-in' && (
                <div>
                  <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Table number</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="T04"
                    className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">
                Special instructions (optional)
              </label>
              <textarea
                rows={2}
                maxLength={250}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any preferences or allergies?"
                className="w-full px-3 py-2.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)] resize-none"
              />
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-[var(--df-border)]">
              <span className="text-sm font-medium text-[var(--df-muted)]">Order total</span>
              <span className="text-xl font-extrabold font-mono tabular-nums text-[var(--df-text)]">
                {formatMoney(total, settings.currencySymbol)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-sm font-semibold"
            >
              Place order now
            </button>
          </form>
        </div>
      )}

      {/* Live Order Tracker Modal */}
      {showTracker && activeTrackedOrder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--df-surface)] border border-[var(--df-border)] rounded-2xl p-6 sm:p-8 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-[var(--df-accent-soft)] text-[var(--df-accent)] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-[var(--df-text)]">
              Order #{activeTrackedOrder.orderNumber}
            </h2>
            <p className="text-sm text-[var(--df-muted)] mt-1">
              Submitted live to the kitchen · updates automatically as staff prepare it.
            </p>

            {/* Step Progress */}
            <div className="my-7 grid grid-cols-4 gap-2">
              {trackerSteps.map((step, idx) => {
                const done = activeStepIdx >= idx;
                return (
                  <div key={step} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-full h-1.5 rounded-full transition-colors ${
                        done ? 'bg-[var(--df-accent)]' : 'bg-[var(--df-surface-2)]'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-semibold ${
                        done ? 'text-[var(--df-accent)]' : 'text-[var(--df-muted)]'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="text-left p-4 rounded-xl bg-[var(--df-bg)] border border-[var(--df-border)] text-xs space-y-1.5 mb-6">
              <div className="flex justify-between">
                <span className="text-[var(--df-muted)]">Guest</span>
                <span className="font-semibold text-[var(--df-text)]">{activeTrackedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--df-muted)]">Service</span>
                <span className="font-semibold text-[var(--df-text)]">
                  {activeTrackedOrder.orderType}
                  {activeTrackedOrder.tableNumber ? ` · ${activeTrackedOrder.tableNumber}` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--df-muted)]">Total</span>
                <span className="font-mono tabular-nums font-bold text-[var(--df-text)]">
                  {formatMoney(activeTrackedOrder.total, settings.currencySymbol)}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowTracker(false)}
                className="flex-1 py-2.5 rounded-lg bg-[var(--df-accent)] text-[var(--df-accent-fg)] text-xs font-semibold"
              >
                Back to menu
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowTracker(false);
                  onBackToAdmin();
                }}
                className="flex-1 py-2.5 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] text-xs font-semibold text-[var(--df-text)]"
              >
                Staff console
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
