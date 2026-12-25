import { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Plus } from 'lucide-react';
import { RestaurantSettings, StaffMember, StaffRole } from '../../types/dineflow';

interface SettingsViewProps {
  settings: RestaurantSettings;
  staff: StaffMember[];
  activeStaffId: string;
  onUpdateSettings: (patch: Partial<RestaurantSettings>) => void;
  onAddStaff: (input: Omit<StaffMember, 'id' | 'initials'>) => void;
  onToggleStaffActive: (id: string) => void;
  onSwitchStaff: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (raw: string) => boolean;
  onResetDemo: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'warning') => void;
}

export function SettingsView({
  settings,
  staff,
  activeStaffId,
  onUpdateSettings,
  onAddStaff,
  onToggleStaffActive,
  onSwitchStaff,
  onExportBackup,
  onImportBackup,
  onResetDemo,
  onNotify,
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('Waiter');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    onAddStaff({
      name: staffName.trim(),
      email: staffEmail.trim(),
      role: staffRole,
      active: true,
    });
    setStaffName('');
    setStaffEmail('');
    onNotify('Staff account added.', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      if (ok) {
        onNotify('Backup restored successfully.', 'success');
      } else {
        onNotify('Invalid backup JSON file.', 'warning');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--df-text)]">Settings</h1>
        <p className="text-sm text-[var(--df-muted)] mt-1">
          Configure restaurant profile, taxes, staff access, and local backups.
        </p>
      </div>

      {/* Restaurant Profile */}
      <section className="p-6 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--df-border)]">
          <div>
            <h2 className="text-base font-bold text-[var(--df-text)]">Restaurant profile</h2>
            <p className="text-xs text-[var(--df-muted)] mt-0.5">Shown on receipts, QR table cards, and customer menu.</p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ storeOpen: !settings.storeOpen })}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors self-start sm:self-auto ${
              settings.storeOpen
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300'
            }`}
          >
            {settings.storeOpen ? 'Store is open' : 'Store is closed'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Restaurant name</label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => onUpdateSettings({ name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Branch</label>
            <input
              type="text"
              value={settings.branch}
              onChange={(e) => onUpdateSettings({ branch: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => onUpdateSettings({ tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Address</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => onUpdateSettings({ address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm text-[var(--df-text)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => onUpdateSettings({ phone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-[var(--df-border)]">
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Currency symbol</label>
            <input
              type="text"
              maxLength={4}
              value={settings.currencySymbol}
              onChange={(e) => onUpdateSettings({ currencySymbol: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Currency code</label>
            <input
              type="text"
              maxLength={5}
              value={settings.currencyCode}
              onChange={(e) => onUpdateSettings({ currencyCode: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono text-[var(--df-text)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Tax rate (%)</label>
            <input
              type="number"
              min={0}
              max={50}
              value={settings.taxRate}
              onChange={(e) => onUpdateSettings({ taxRate: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono tabular-nums text-[var(--df-text)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--df-muted)] mb-1">Service charge (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={settings.serviceChargeRate}
              onChange={(e) => onUpdateSettings({ serviceChargeRate: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-sm font-mono tabular-nums text-[var(--df-text)]"
            />
          </div>
        </div>
      </section>

      {/* Staff Accounts */}
      <section className="p-6 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] space-y-5">
        <div>
          <h2 className="text-base font-bold text-[var(--df-text)]">Staff directory</h2>
          <p className="text-xs text-[var(--df-muted)] mt-0.5">
            Local workspace mode is active. Switch profiles anytime or add team members.
          </p>
        </div>

        <div className="divide-y divide-[var(--df-border)]">
          {staff.map((member) => {
            const isActive = member.id === activeStaffId;
            return (
              <div key={member.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--df-surface-2)] text-[var(--df-text)] text-xs font-bold flex items-center justify-center shrink-0">
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--df-text)] truncate">
                      {member.name}
                      {isActive && (
                        <span className="ml-2 text-xs font-normal text-[var(--df-accent)]">(Active)</span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--df-muted)] truncate">
                      {member.role} · {member.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!isActive && member.active && (
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchStaff(member.id);
                        onNotify(`Switched to ${member.name} (${member.role}).`);
                      }}
                      className="px-3 py-1.5 rounded-md border border-[var(--df-border)] text-xs font-medium text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
                    >
                      Use profile
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isActive}
                    onClick={() => onToggleStaffActive(member.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium disabled:opacity-40 ${
                      member.active
                        ? 'text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/10'
                        : 'text-amber-600 dark:text-amber-300 hover:bg-amber-500/10'
                    }`}
                  >
                    {member.active ? 'Active' : 'Disabled'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddStaff} className="pt-4 border-t border-[var(--df-border)] grid grid-cols-1 sm:grid-cols-[1fr_1fr_130px_auto] gap-2.5">
          <input
            type="text"
            required
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            placeholder="Full name"
            className="px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-xs text-[var(--df-text)]"
          />
          <input
            type="email"
            required
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            placeholder="staff@oliveandoak.cafe"
            className="px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-xs text-[var(--df-text)]"
          />
          <select
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value as StaffRole)}
            className="px-3 py-2 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] text-xs text-[var(--df-text)]"
          >
            <option value="Admin">Admin</option>
            <option value="Kitchen">Kitchen</option>
            <option value="Waiter">Waiter</option>
            <option value="Cashier">Cashier</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] text-[var(--df-accent-fg)] text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>
      </section>

      {/* Data & Backup */}
      <section className="p-6 rounded-xl bg-[var(--df-surface)] border border-[var(--df-border)] space-y-4">
        <div>
          <h2 className="text-base font-bold text-[var(--df-text)]">Data & backup</h2>
          <p className="text-xs text-[var(--df-muted)] mt-0.5">
            All orders, menu items, tables, and settings are stored locally in this browser and sync live across open tabs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              onExportBackup();
              onNotify('JSON backup downloaded.', 'success');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)]"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON backup
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--df-border)] bg-[var(--df-bg)] hover:bg-[var(--df-surface-2)] text-xs font-semibold text-[var(--df-text)]"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset sample data
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                  onNotify('Sample data restored.', 'success');
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-[var(--df-border)] text-xs font-medium text-[var(--df-muted)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
