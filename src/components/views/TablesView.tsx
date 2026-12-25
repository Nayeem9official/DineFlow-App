import { useMemo, useState } from 'react';
import { Plus, QrCode, Trash2, X } from 'lucide-react';
import { DiningTable, Order, RestaurantSettings, TableStatus, TableZone } from '../../types/dineflow';
import { formatMoney } from '../../lib/format';
import { TableStatusText } from '../ui/StatusLabel';

interface TablesViewProps {
  tables: DiningTable[];
  orders: Order[];
  settings: RestaurantSettings;
  onAddTable: (input: Omit<DiningTable, 'id'>) => void;
  onSetTableStatus: (id: string, status: TableStatus, guestName?: string, reservationTime?: string) => void;
  onDeleteTable: (id: string) => void;
  onStartOrderForTable: (tableCode: string) => void;
  onOpenQrForTable: (tableCode: string) => void;
  onSelectOrder: (order: Order) => void;
}

const ZONES: Array<'All' | TableZone> = ['All', 'Main Hall', 'Window', 'Patio'];

export function TablesView({
  tables,
  orders,
  settings,
  onAddTable,
  onSetTableStatus,
  onDeleteTable,
  onStartOrderForTable,
  onOpenQrForTable,
  onSelectOrder,
}: TablesViewProps) {
  const [zone, setZone] = useState<'All' | TableZone>('All');
  const [selectedId, setSelectedId] = useState<string | null>(tables[0]?.id ?? null);
  const [showAdd, setShowAdd] = useState(false);

  const [newCode, setNewCode] = useState('');
  const [newSeats, setNewSeats] = useState('4');
  const [newZone, setNewZone] = useState<TableZone>('Main Hall');
  const [guestDraft, setGuestDraft] = useState('');
  const [timeDraft, setTimeDraft] = useState('7:30 PM');

  const stats = useMemo(
    () => ({
      total: tables.length,
      available: tables.filter((t) => t.status === 'Available').length,
      occupied: tables.filter((t) => t.status === 'Occupied').length,
      reserved: tables.filter((t) => t.status === 'Reserved').length,
    }),
    [tables]
  );

  const filteredTables = useMemo(
    () => (zone === 'All' ? tables : tables.filter((t) => t.zone === zone)),
    [tables, zone]
  );

  const selectedTable = tables.find((t) => t.id === selectedId) ?? null;
  const activeOrderForTable = useMemo(() => {
    if (!selectedTable) return null;
    return (
      orders.find(
        (o) =>
          o.tableNumber.toUpperCase() === selectedTable.code.toUpperCase() &&
          (o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready')
      ) ?? null
    );
  }, [orders, selectedTable]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    if (!code) return;
    onAddTable({
      code,
      seats: Math.max(1, Number(newSeats) || 2),
      zone: newZone,
      status: 'Available',
    });
    setNewCode('');
    setNewSeats('4');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Tables</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            Monitor seating across dining zones and link tables straight to POS and QR codes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add table
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Total tables</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">{stats.total}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Available</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-300 mt-1.5">
            {stats.available}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Occupied</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-300 mt-1.5">
            {stats.occupied}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="text-xs text-[var(--df-muted)]">Reserved</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-sky-600 dark:text-sky-300 mt-1.5">
            {stats.reserved}
          </div>
        </div>
      </div>

      {/* Split Layout: Floor Plan + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_360px] gap-5 items-start">
        <section className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--df-surface-2)] self-start">
              {ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZone(z)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    zone === z
                      ? 'bg-[var(--df-surface)] text-[var(--df-text)] shadow-xs'
                      : 'text-[var(--df-muted)] hover:text-[var(--df-text)]'
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--df-muted)]">
              <span className="text-emerald-600 dark:text-emerald-300 font-medium">Available</span>
              <span className="text-amber-600 dark:text-amber-300 font-medium">Occupied</span>
              <span className="text-sky-600 dark:text-sky-300 font-medium">Reserved</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {filteredTables.map((table) => {
              const selected = table.id === selectedId;
              const style =
                table.status === 'Available'
                  ? 'border-emerald-500/35 bg-emerald-500/6'
                  : table.status === 'Occupied'
                  ? 'border-amber-500/40 bg-amber-500/8'
                  : 'border-sky-500/35 bg-sky-500/8';
              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(table.id);
                    setGuestDraft(table.guestName || '');
                    setTimeDraft(table.reservationTime || '7:30 PM');
                  }}
                  className={`min-h-[108px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${style} ${
                    selected ? 'ring-2 ring-[var(--df-accent)] ring-offset-2 ring-offset-[var(--df-surface)]' : ''
                  }`}
                >
                  <span className="text-base font-extrabold font-display text-[var(--df-text)]">
                    {table.code}
                  </span>
                  <span className="text-[11px] text-[var(--df-muted)]">
                    {table.seats} seats · {table.zone}
                  </span>
                  <TableStatusText status={table.status} />
                </button>
              );
            })}
          </div>
        </section>

        {/* Inspector */}
        <aside className="p-5 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] space-y-5">
          {!selectedTable ? (
            <div className="py-10 text-center text-xs text-[var(--df-muted)]">
              Select a table to view details and manage service.
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-[var(--df-border)]">
                <div>
                  <h2 className="text-xl font-extrabold text-[var(--df-text)]">
                    Table {selectedTable.code}
                  </h2>
                  <p className="text-xs text-[var(--df-muted)] mt-0.5">
                    {selectedTable.seats} seats · {selectedTable.zone}
                  </p>
                </div>
                <TableStatusText status={selectedTable.status} />
              </div>

              {activeOrderForTable && (
                <div className="p-3.5 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-mono font-bold text-[var(--df-accent)]">
                      #{activeOrderForTable.orderNumber}
                    </span>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[var(--df-text)]">
                      {formatMoney(activeOrderForTable.total, settings.currencySymbol)}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--df-muted)] mb-2">
                    {activeOrderForTable.customerName} · {activeOrderForTable.status}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectOrder(activeOrderForTable)}
                    className="text-xs font-semibold text-[var(--df-accent)] hover:underline"
                  >
                    Open active order →
                  </button>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">
                    Guest / reservation name
                  </label>
                  <input
                    type="text"
                    value={guestDraft}
                    onChange={(e) => setGuestDraft(e.target.value)}
                    placeholder="Optional guest name"
                    className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-xs text-[var(--df-text)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">
                    Reservation time
                  </label>
                  <input
                    type="text"
                    value={timeDraft}
                    onChange={(e) => setTimeDraft(e.target.value)}
                    placeholder="e.g. 7:30 PM"
                    className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-xs text-[var(--df-text)]"
                  />
                </div>

                <div>
                  <div className="text-xs font-medium text-[var(--df-muted)] mb-2">Set status</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Available', 'Occupied', 'Reserved'] as TableStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          onSetTableStatus(selectedTable.id, st, guestDraft || undefined, timeDraft || undefined)
                        }
                        className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                          selectedTable.status === st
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

              <div className="pt-4 border-t border-[var(--df-border)] space-y-2">
                <button
                  type="button"
                  onClick={() => onStartOrderForTable(selectedTable.code)}
                  className="w-full py-2.5 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold transition-colors"
                >
                  Create order for {selectedTable.code}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenQrForTable(selectedTable.code)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)]"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Table QR
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTable(selectedTable.id);
                      setSelectedId(null);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                    aria-label="Delete table"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Add Table Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-sm bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--df-text)]">Add dining table</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 text-[var(--df-muted)] hover:text-[var(--df-text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Table code</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="e.g. T17"
                className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Seats</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newSeats}
                  onChange={(e) => setNewSeats(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Zone</label>
                <select
                  value={newZone}
                  onChange={(e) => setNewZone(e.target.value as TableZone)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                >
                  <option value="Main Hall">Main Hall</option>
                  <option value="Window">Window</option>
                  <option value="Patio">Patio</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-lg border border-[var(--df-border)] text-xs font-semibold text-[var(--df-text)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[var(--df-accent)] text-[var(--df-accent-fg)] text-xs font-semibold"
              >
                Add table
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
