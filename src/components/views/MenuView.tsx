import { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import { MenuCategory, MenuItem, Order, RestaurantSettings } from '../../types/dineflow';
import { formatMoney } from '../../lib/format';
import { PHOTO_PRESETS } from '../../data/seedData';
import { DishThumbnail } from '../ui/DishThumbnail';

interface MenuViewProps {
  menu: MenuItem[];
  orders: Order[];
  settings: RestaurantSettings;
  onAdd: (item: Omit<MenuItem, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<MenuItem>) => void;
  onDelete: (id: string) => void;
}

const CATEGORIES: MenuCategory[] = ['Burgers', 'Pizza', 'Salads', 'Wraps', 'Beverages', 'Desserts'];
const ACCENT_TONES: MenuItem['accentTone'][] = ['forest', 'amber', 'sage', 'espresso', 'terracotta', 'slate'];

export function MenuView({ menu, orders, settings, onAdd, onUpdate, onDelete }: MenuViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | MenuCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<MenuCategory>('Burgers');
  const [price, setPrice] = useState('350');
  const [prepMinutes, setPrepMinutes] = useState('10');
  const [description, setDescription] = useState('');
  const [available, setAvailable] = useState(true);
  const [image, setImage] = useState('');
  const [accentTone, setAccentTone] = useState<MenuItem['accentTone']>('forest');

  const popularityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      for (const i of o.items) {
        map.set(i.id, (map.get(i.id) || 0) + i.quantity);
      }
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((m) => {
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    });
  }, [menu, categoryFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCategory('Burgers');
    setPrice('320');
    setPrepMinutes('10');
    setDescription('');
    setAvailable(true);
    setImage('');
    setAccentTone('forest');
    setModalOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setPrice(String(item.price));
    setPrepMinutes(String(item.prepMinutes));
    setDescription(item.description);
    setAvailable(item.available);
    setImage(item.image || '');
    setAccentTone(item.accentTone);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload: Omit<MenuItem, 'id'> = {
      name: name.trim(),
      category,
      price: Math.max(0, Number(price) || 0),
      prepMinutes: Math.max(1, Number(prepMinutes) || 10),
      description: description.trim() || 'Freshly prepared to order.',
      available,
      image: image.trim() || undefined,
      accentTone,
    };
    if (editing) {
      onUpdate(editing.id, payload);
    } else {
      onAdd(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Menu & items</h1>
          <p className="text-sm text-[var(--df-muted)] mt-1">
            {menu.length} dishes · changes sync instantly with the customer QR menu.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add dish
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] overflow-x-auto">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-[var(--df-accent)] text-[var(--df-accent-fg)]'
                  : 'text-[var(--df-muted)] hover:text-[var(--df-text)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative lg:w-64">
          <Search className="w-4 h-4 text-[var(--df-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--df-surface)] border border-[var(--df-border)] text-xs text-[var(--df-text)] placeholder:text-[var(--df-muted)] focus:outline-none focus:border-[var(--df-accent)]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--df-border)] text-left text-xs text-[var(--df-muted)]">
                <th className="py-3 px-5 font-medium">Dish</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium text-right">Price</th>
                <th className="py-3 px-4 font-medium text-right">Prep</th>
                <th className="py-3 px-4 font-medium text-right">Ordered</th>
                <th className="py-3 px-4 font-medium">Availability</th>
                <th className="py-3 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--df-border)]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--df-surface-2)]/50 transition-colors">
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <DishThumbnail item={item} compact className="w-11 h-11 rounded-lg shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--df-text)] truncate">{item.name}</div>
                        <div className="text-[11px] text-[var(--df-muted)] truncate max-w-[280px]">
                          {item.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--df-muted)] whitespace-nowrap">
                    {item.category}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[var(--df-text)] whitespace-nowrap">
                    {formatMoney(item.price, settings.currencySymbol)}
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-mono tabular-nums text-[var(--df-muted)] whitespace-nowrap">
                    {item.prepMinutes}m
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-mono tabular-nums text-[var(--df-muted)] whitespace-nowrap">
                    {popularityMap.get(item.id) || 0}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onUpdate(item.id, { available: !item.available })}
                      className={`text-xs font-semibold transition-colors ${
                        item.available
                          ? 'text-emerald-600 dark:text-emerald-300 hover:underline'
                          : 'text-amber-600 dark:text-amber-300 hover:underline'
                      }`}
                    >
                      {item.available ? 'Available' : 'Sold out'}
                    </button>
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-md text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="p-2 rounded-md text-[var(--df-muted)] hover:text-rose-500 hover:bg-rose-500/10"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[var(--df-surface)] border border-[var(--df-border)] rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--df-text)]">
                {editing ? 'Edit dish' : 'Add menu dish'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Dish name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Truffle mushroom pizza"
                className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MenuCategory)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">
                  Price ({settings.currencySymbol})
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Prep (min)</label>
                <input
                  type="number"
                  min={1}
                  value={prepMinutes}
                  onChange={(e) => setPrepMinutes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Key ingredients and tasting notes..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Photo preset</label>
                <select
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
                >
                  <option value="">Styled category card (no photo)</option>
                  {PHOTO_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Card tone</label>
                <select
                  value={accentTone}
                  onChange={(e) => setAccentTone(e.target.value as MenuItem['accentTone'])}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)] capitalize"
                >
                  {ACCENT_TONES.map((t) => (
                    <option key={t} value={t} className="capitalize">{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[var(--df-text)] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--df-accent)]"
              />
              <span>Available on menu and QR ordering</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--df-border)]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[var(--df-border)] text-xs font-semibold text-[var(--df-text)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold"
              >
                {editing ? 'Save changes' : 'Add dish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
