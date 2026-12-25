export type AppView =
  | 'overview'
  | 'orders'
  | 'kitchen'
  | 'tables'
  | 'menu'
  | 'qr'
  | 'customers'
  | 'reports'
  | 'settings'
  | 'customer-menu';

export type OrderStatus =
  | 'Pending'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export type OrderType = 'Dine-in' | 'Takeaway' | 'Delivery';

export type TableStatus = 'Available' | 'Occupied' | 'Reserved';

export type TableZone = 'Main Hall' | 'Window' | 'Patio';

export type StaffRole = 'Admin' | 'Kitchen' | 'Waiter' | 'Cashier';

export type MenuCategory = 'Burgers' | 'Pizza' | 'Salads' | 'Wraps' | 'Beverages' | 'Desserts';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  available: boolean;
  image?: string;
  prepMinutes: number;
  accentTone: 'forest' | 'amber' | 'sage' | 'espresso' | 'terracotta' | 'slate';
}

export interface OrderItem {
  id: string;
  name: string;
  category: MenuCategory;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  orderType: OrderType;
  tableNumber: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  status: OrderStatus;
  source: 'QR Menu' | 'POS Counter' | 'Phone';
  paymentMethod: 'Cash' | 'Card' | 'bKash / Nagad' | 'Unpaid';
  createdAt: string;
  updatedAt: string;
}

export interface DiningTable {
  id: string;
  code: string;
  seats: number;
  zone: TableZone;
  status: TableStatus;
  guestName?: string;
  reservationTime?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  initials: string;
  active: boolean;
}

export interface RestaurantSettings {
  name: string;
  branch: string;
  tagline: string;
  address: string;
  phone: string;
  currencySymbol: string;
  currencyCode: string;
  taxRate: number;
  serviceChargeRate: number;
  storeOpen: boolean;
  kitchenSound: boolean;
  theme: 'dark' | 'light';
}

export interface CustomerSummary {
  key: string;
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
  favoriteType: OrderType;
  orders: Order[];
}

export interface DineFlowState {
  menu: MenuItem[];
  orders: Order[];
  tables: DiningTable[];
  staff: StaffMember[];
  activeStaffId: string;
  settings: RestaurantSettings;
  lastCustomerOrderId: string | null;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'neutral' | 'success' | 'warning';
}
