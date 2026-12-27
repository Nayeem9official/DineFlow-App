import { useState, useCallback, useEffect } from 'react';
import { AppView, Order, ToastMessage } from './types/dineflow';
import { useDineFlowStore } from './store/useDineFlowStore';
import { AppShell } from './components/layout/AppShell';
import { OverviewView } from './components/views/OverviewView';
import { OrdersView } from './components/views/OrdersView';
import { KitchenView } from './components/views/KitchenView';
import { TablesView } from './components/views/TablesView';
import { MenuView } from './components/views/MenuView';
import { QrOrderingView } from './components/views/QrOrderingView';
import { CustomerMenuView } from './components/views/CustomerMenuView';
import { CustomersView } from './components/views/CustomersView';
import { ReportsView } from './components/views/ReportsView';
import { SettingsView } from './components/views/SettingsView';
import { OrderBuilderModal } from './components/modals/OrderBuilderModal';
import { OrderDetailDrawer } from './components/modals/OrderDetailDrawer';
import { StaffSwitchModal } from './components/modals/StaffSwitchModal';
import { ContactDemoModal } from './components/modals/ContactDemoModal';
import { LegalInfoModal, LegalTab } from './components/modals/LegalInfoModal';
import { ToastStack } from './components/ui/Toast';

function getInitialRoute(): { view: AppView; table: string } {
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view');
  const tableParam = (params.get('table') || '').toUpperCase();
  if (viewParam === 'order') {
    return { view: 'customer-menu', table: tableParam };
  }
  return { view: 'overview', table: '' };
}

export default function App() {
  const initialRoute = getInitialRoute();
  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [customerTable, setCustomerTable] = useState<string>(initialRoute.table);
  const [qrInitialTable, setQrInitialTable] = useState<string | undefined>(undefined);

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderModalTable, setOrderModalTable] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'neutral') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const store = useDineFlowStore(notify);
  const { state, activeStaff } = store;

  // Sync URL query when switching to/from customer QR menu
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeView === 'customer-menu') {
      url.searchParams.set('view', 'order');
      if (customerTable) url.searchParams.set('table', customerTable);
    } else {
      url.searchParams.delete('view');
      url.searchParams.delete('table');
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeView, customerTable]);

  const activeOrderCount = state.orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready'
  ).length;

  const selectedOrder: Order | null = selectedOrderId
    ? state.orders.find((o) => o.id === selectedOrderId) ?? null
    : null;

  const handleOpenCustomerMenu = (tableCode = '') => {
    setCustomerTable(tableCode);
    setActiveView('customer-menu');
  };

  const handleOpenNewOrder = (tableCode = '') => {
    setOrderModalTable(tableCode);
    setOrderModalOpen(true);
  };

  if (activeView === 'customer-menu') {
    return (
      <>
        <CustomerMenuView
          menu={state.menu}
          orders={state.orders}
          settings={state.settings}
          prefillTable={customerTable}
          lastCustomerOrderId={state.lastCustomerOrderId}
          onPlaceOrder={(input) => {
            const created = store.createOrder(input);
            notify(`Order #${created.orderNumber} sent to kitchen.`, 'success');
            return created;
          }}
          onBackToAdmin={() => setActiveView('overview')}
          onNotify={notify}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <AppShell
        activeView={activeView}
        onNavigate={setActiveView}
        settings={state.settings}
        onToggleTheme={store.toggleTheme}
        activeStaff={activeStaff}
        activeOrderCount={activeOrderCount}
        onOpenNewOrder={() => handleOpenNewOrder('')}
        onOpenStaffSwitch={() => setStaffModalOpen(true)}
        onOpenCustomerPreview={() => handleOpenCustomerMenu('')}
        onOpenContactDemo={() => setContactModalOpen(true)}
        onOpenLegal={(tab) => setLegalTab(tab)}
      >
        {activeView === 'overview' && (
          <OverviewView
            orders={state.orders}
            menu={state.menu}
            tables={state.tables}
            settings={state.settings}
            activeStaff={activeStaff}
            onNavigate={setActiveView}
            onSelectOrder={(o) => setSelectedOrderId(o.id)}
            onExportCsv={() => {
              store.exportOrdersCsv();
              notify('Daily report exported as CSV.', 'success');
            }}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={state.orders}
            settings={state.settings}
            onSelectOrder={(o) => setSelectedOrderId(o.id)}
            onUpdateStatus={(id, st) => {
              store.updateOrderStatus(id, st);
              notify(`Order marked ${st}.`, 'success');
            }}
            onOpenNewOrder={() => handleOpenNewOrder('')}
            onExportCsv={() => {
              store.exportOrdersCsv();
              notify('Orders CSV exported.', 'success');
            }}
          />
        )}

        {activeView === 'kitchen' && (
          <KitchenView
            orders={state.orders}
            settings={state.settings}
            hasUndo={store.hasUndoStatus}
            onUpdateStatus={(id, st) => {
              store.updateOrderStatus(id, st);
              notify(`Ticket moved to ${st}.`, 'success');
            }}
            onUndoStatus={() => {
              if (store.undoLastOrderStatus()) {
                notify('Last ticket status restored.');
              }
            }}
            onToggleSound={() => {
              store.updateSettings({ kitchenSound: !state.settings.kitchenSound });
            }}
            onSelectOrder={(o) => setSelectedOrderId(o.id)}
          />
        )}

        {activeView === 'tables' && (
          <TablesView
            tables={state.tables}
            orders={state.orders}
            settings={state.settings}
            onAddTable={(input) => {
              store.addTable(input);
              notify(`Table ${input.code.toUpperCase()} added.`, 'success');
            }}
            onSetTableStatus={(id, st, guest, time) => {
              store.setTableStatus(id, st, guest, time);
              notify(`Table marked ${st}.`);
            }}
            onDeleteTable={(id) => {
              store.deleteTable(id);
              notify('Table removed.');
            }}
            onStartOrderForTable={(code) => handleOpenNewOrder(code)}
            onOpenQrForTable={(code) => {
              setQrInitialTable(code);
              setActiveView('qr');
            }}
            onSelectOrder={(o) => setSelectedOrderId(o.id)}
          />
        )}

        {activeView === 'menu' && (
          <MenuView
            menu={state.menu}
            orders={state.orders}
            settings={state.settings}
            onAdd={(item) => {
              store.addMenuItem(item);
              notify(`${item.name} added to menu.`, 'success');
            }}
            onUpdate={(id, patch) => {
              store.updateMenuItem(id, patch);
              notify('Menu updated.', 'success');
            }}
            onDelete={(id) => {
              store.deleteMenuItem(id);
              notify('Dish removed from menu.');
            }}
          />
        )}

        {activeView === 'qr' && (
          <QrOrderingView
            tables={state.tables}
            settings={state.settings}
            initialTableCode={qrInitialTable}
            onOpenCustomerMenu={(code) => handleOpenCustomerMenu(code)}
            onNotify={notify}
          />
        )}

        {activeView === 'customers' && (
          <CustomersView
            orders={state.orders}
            settings={state.settings}
            onSelectOrder={(o) => setSelectedOrderId(o.id)}
          />
        )}

        {activeView === 'reports' && (
          <ReportsView
            orders={state.orders}
            settings={state.settings}
            onExportCsv={() => {
              store.exportOrdersCsv();
              notify('Sales report CSV exported.', 'success');
            }}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={state.settings}
            staff={state.staff}
            activeStaffId={state.activeStaffId}
            onUpdateSettings={store.updateSettings}
            onAddStaff={store.addStaffMember}
            onToggleStaffActive={store.toggleStaffActive}
            onSwitchStaff={store.setActiveStaff}
            onExportBackup={store.exportBackupJson}
            onImportBackup={store.importBackupJson}
            onResetDemo={store.resetDemoData}
            onNotify={notify}
          />
        )}
      </AppShell>

      <OrderBuilderModal
        open={orderModalOpen}
        initialTable={orderModalTable}
        menu={state.menu}
        tables={state.tables}
        settings={state.settings}
        onClose={() => setOrderModalOpen(false)}
        onSubmit={(input) => {
          const created = store.createOrder(input);
          notify(`Order #${created.orderNumber} created.`, 'success');
          return created;
        }}
      />

      <OrderDetailDrawer
        order={selectedOrder}
        settings={state.settings}
        onClose={() => setSelectedOrderId(null)}
        onUpdateStatus={(id, st) => {
          store.updateOrderStatus(id, st);
          notify(`Order updated to ${st}.`, 'success');
        }}
        onUpdatePayment={(id, method) => {
          store.updateOrderPayment(id, method);
          notify(`Payment set to ${method}.`);
        }}
        onDelete={(id) => {
          store.deleteOrder(id);
          notify('Order deleted.');
        }}
      />

      <StaffSwitchModal
        open={staffModalOpen}
        staff={state.staff}
        activeStaffId={state.activeStaffId}
        onSelect={(id) => {
          store.setActiveStaff(id);
          const found = state.staff.find((s) => s.id === id);
          if (found) notify(`Active staff: ${found.name} (${found.role}).`);
        }}
        onClose={() => setStaffModalOpen(false)}
      />

      <ContactDemoModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        onNotify={notify}
      />

      <LegalInfoModal
        open={legalTab !== null}
        activeTab={legalTab ?? 'privacy'}
        onTabChange={(tab) => setLegalTab(tab)}
        onClose={() => setLegalTab(null)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
