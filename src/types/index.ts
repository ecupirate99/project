export type MessageRole = 'user' | 'rivet';
export type MessageSource = 'live' | 'demo' | 'error' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  source?: MessageSource;
}

export interface Customer {
  code: string;
  company: string;
  contact: string;
  city: string;
}

export interface Product {
  sku: string;
  product: string;
  category: string;
  price: number;
}

export interface Order {
  order: string;
  customer: string;
  status: 'Shipped' | 'Processing' | 'Delayed';
  total: number;
  carrier?: string;
  tracking?: string;
  expected: string;
}

export interface Invoice {
  invoice: string;
  customer: string;
  amount: number;
  paid: number;
  status: 'Unpaid' | 'Paid' | 'Partially Paid';
}

export interface InventoryRecord {
  sku: string;
  location: string;
  onHand: number;
  reserved: number;
  available: number;
}

export interface DashboardSummary {
  totalCustomers: number;
  activeProducts: number;
  totalOrders: number;
  totalInvoices: number;
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  overdue: number;
}

export type DataEntityType = 'customers' | 'products' | 'orders' | 'invoices' | 'inventory' | 'summary';
export type DataSource = 'live' | 'demo';

export type ConnectionState = 'unconfigured' | 'untested' | 'connected' | 'error';

export interface SampleQuestion {
  id: string;
  category: 'customers' | 'orders' | 'invoices' | 'inventory' | 'products' | 'intelligence';
  text: string;
}
