import { ReactNode, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Flame,
  Grid3x3,
  UtensilsCrossed,
  QrCode,
  Users,
  BarChart3,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Plus,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { AppView, RestaurantSettings, StaffMember } from '../../types/dineflow';

interface AppShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  settings: RestaurantSettings;
  onToggleTheme: () => void;
  activeStaff: StaffMember;
  activeOrderCount: number;
  onOpenNewOrder: () => void;
  onOpenStaffSwitch: () => void;
  onOpenCustomerPreview: () => void;
  onOpenContactDemo: () => void;
  onOpenLegal: (tab: 'privacy' | 'terms') => void;
  children: ReactNode;
}

interface NavItem {
  id: AppView;
  label: string;
  icon: typeof LayoutDashboard;
  group: 'workspace' | 'management';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'workspace' },
  { id: 'orders', label: 'Orders', icon: ClipboardList, group: 'workspace' },
  { id: 'kitchen', label: 'Kitchen display', icon: Flame, group: 'workspace' },
  { id: 'tables', label: 'Tables', icon: Grid3x3, group: 'workspace' },
  { id: 'menu', label: 'Menu & items', icon: UtensilsCrossed, group: 'management' },
  { id: 'qr', label: 'QR ordering', icon: QrCode, group: 'management' },
  { id: 'customers', label: 'Customers', icon: Users, group: 'management' },
  { id: 'reports', label: 'Reports', icon: BarChart3, group: 'management' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'management' },
];

const VIEW_LABELS: Record<AppView, { section: string; title: string }> = {
  overview: { section: 'Workspace', title: 'Overview' },
  orders: { section: 'Workspace', title: 'Orders' },
  kitchen: { section: 'Workspace', title: 'Kitchen display' },
  tables: { section: 'Workspace', title: 'Tables' },
  menu: { section: 'Management', title: 'Menu & items' },
  qr: { section: 'Management', title: 'QR ordering' },
  customers: { section: 'Management', title: 'Customers' },
  reports: { section: 'Management', title: 'Reports' },
  settings: { section: 'Management', title: 'Settings' },
  'customer-menu': { section: 'Customer', title: 'Digital menu' },
};

export function AppShell({
  activeView,
  onNavigate,
  settings,
  onToggleTheme,
  activeStaff,
  activeOrderCount,
  onOpenNewOrder,
  onOpenStaffSwitch,
  onOpenCustomerPreview,
  onOpenContactDemo,
  onOpenLegal,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const crumb = VIEW_LABELS[activeView];
  const workspaceItems = NAV_ITEMS.filter((i) => i.group === 'workspace');
  const managementItems = NAV_ITEMS.filter((i) => i.group === 'management');

  const handleNav = (id: AppView) => {
    onNavigate(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--df-bg)] text-[var(--df-text)] flex">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[248px] bg-[var(--df-sidebar)] border-r border-[var(--df-border)] flex flex-col px-4 py-6 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2 mb-6">
          <button
            type="button"
            onClick={() => handleNav('overview')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--df-accent)] text-[var(--df-accent-fg)] font-display font-extrabold text-xl flex items-center justify-center shrink-0">
              D
            </span>
            <span className="font-display font-extrabold text-lg tracking-tight text-[var(--df-text)] whitespace-nowrap">
              DineFlow
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-[var(--df-muted)] hover:text-[var(--df-text)]"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Restaurant Branch Summary */}
        <div className="mx-1 mb-6 px-3 py-2.5 rounded-lg bg-[var(--df-surface-2)] border border-[var(--df-border)]">
          <div className="text-xs font-semibold text-[var(--df-text)] truncate">{settings.name}</div>
          <div className="text-[11px] text-[var(--df-muted)] truncate mt-0.5">
            {settings.branch} · {settings.storeOpen ? 'Open' : 'Closed'}
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto space-y-6 pr-0.5">
          <div>
            <div className="px-2.5 mb-2 text-[11px] font-semibold tracking-wider text-[var(--df-muted)]">
              Workspace
            </div>
            <nav className="space-y-0.5" aria-label="Workspace navigation">
              {workspaceItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--df-accent-soft)] text-[var(--df-accent)]'
                        : 'text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'orders' && activeOrderCount > 0 && (
                      <span className="text-xs font-mono tabular-nums font-semibold text-[var(--df-accent)]">
                        {activeOrderCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-2.5 mb-2 text-[11px] font-semibold tracking-wider text-[var(--df-muted)]">
              Management
            </div>
            <nav className="space-y-0.5" aria-label="Management navigation">
              {managementItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--df-accent-soft)] text-[var(--df-accent)]'
                        : 'text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="px-1 pt-2">
            <button
              type="button"
              onClick={onOpenCustomerPreview}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-[var(--df-border)] text-xs font-semibold text-[var(--df-text)] hover:bg-[var(--df-surface-2)] transition-colors whitespace-nowrap"
            >
              <span>Customer menu</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--df-muted)] shrink-0" />
            </button>
          </div>
        </div>

        {/* Staff Profile & Footer */}
        <div className="pt-4 mt-4 border-t border-[var(--df-border)] space-y-3">
          <button
            type="button"
            onClick={onOpenStaffSwitch}
            className="w-full flex items-center gap-2.5 px-1.5 py-1.5 rounded-lg hover:bg-[var(--df-surface-2)] transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--df-accent-soft)] text-[var(--df-accent)] text-xs font-bold flex items-center justify-center shrink-0">
              {activeStaff.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--df-text)] truncate">{activeStaff.name}</div>
              <div className="text-[11px] text-[var(--df-muted)] truncate">{activeStaff.role}</div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--df-muted)] shrink-0" />
          </button>
          <div className="text-center text-[10px] tracking-widest text-[var(--df-muted)]">
            Powered by <span className="font-semibold text-[var(--df-accent)]">NYM TECH</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[248px] flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-[var(--df-bg)]/95 backdrop-blur border-b border-[var(--df-border)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[var(--df-muted)] hover:text-[var(--df-text)] hover:bg-[var(--df-surface-2)]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-[var(--df-muted)] hidden sm:inline whitespace-nowrap">{crumb.section}</span>
              <span className="text-[var(--df-muted)] hidden sm:inline">/</span>
              <span className="font-semibold text-[var(--df-text)] whitespace-nowrap">{crumb.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-9 h-9 rounded-lg border border-[var(--df-border)] bg-[var(--df-surface)] text-[var(--df-muted)] hover:text-[var(--df-text)] flex items-center justify-center transition-colors shrink-0"
              aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenNewOrder}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--df-accent)] hover:bg-[var(--df-accent-hover)] text-[var(--df-accent-fg)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>New order</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>

        <footer className="w-full bg-[var(--df-sidebar)] border-t border-[var(--df-border)] mt-auto">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-[var(--df-muted)]">
                <span className="font-display font-bold text-[var(--df-text)]">DineFlow</span>
                {' '}by{' '}
                <span className="font-semibold text-[var(--df-accent)]">NYM TECH</span>
              </div>
              <button
                type="button"
                onClick={onOpenContactDemo}
                className="text-xs font-semibold text-[var(--df-accent)] hover:text-[var(--df-accent-hover)] transition-colors whitespace-nowrap"
              >
                Contact NYM TECH Demo Team
              </button>
            </div>

            <div className="pt-3.5 border-t border-[var(--df-border)] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--df-muted)]">
              <span>© 2026 NYM TECH. All rights reserved.</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[var(--df-text)] transition-colors whitespace-nowrap"
                >
                  Privacy Policy
                </button>
                <span aria-hidden="true" className="text-[var(--df-border)]">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[var(--df-text)] transition-colors whitespace-nowrap"
                >
                  Terms of Service
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
