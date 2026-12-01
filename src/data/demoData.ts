import type { Customer, Product, Order, Invoice, InventoryRecord } from '../types';

export const customers: Customer[] = [
  { code: 'CUS-001', company: 'Becker Industries', contact: 'John Becker', city: 'Raleigh' },
  { code: 'CUS-002', company: 'Carolina Manufacturing', contact: 'Sarah Mitchell', city: 'Durham' },
  { code: 'CUS-003', company: 'Atlantic Valve Company', contact: 'Michael Turner', city: 'Wilmington' },
  { code: 'CUS-004', company: 'Piedmont Industrial Supply', contact: 'Robert Hayes', city: 'Greensboro' },
  { code: 'CUS-005', company: 'Eastern Motor Works', contact: 'Lisa Morgan', city: 'Wilson' },
];

export const products: Product[] = [
  { sku: 'SCX75', product: 'Industrial Valve', category: 'Valves', price: 425 },
  { sku: 'SCX100', product: 'Industrial Valve', category: 'Valves', price: 575 },
  { sku: 'MT200', product: 'Industrial Motor', category: 'Motors', price: 2450 },
  { sku: 'MT100', product: 'Industrial Motor', category: 'Motors', price: 1650 },
  { sku: 'VP50', product: 'Precision Valve', category: 'Valves', price: 185 },
  { sku: 'SCX150', product: 'Industrial Valve', category: 'Valves', price: 825 },
];

export const orders: Order[] = [
  { order: 'ORD-1001', customer: 'Becker Industries', status: 'Shipped', total: 4250, carrier: 'FedEx', tracking: 'FX123456789', expected: '2026-12-02' },
  { order: 'ORD-1002', customer: 'Carolina Manufacturing', status: 'Processing', total: 1650, expected: '2026-12-05' },
  { order: 'ORD-1003', customer: 'Atlantic Valve Company', status: 'Delayed', total: 2450, carrier: 'UPS', tracking: 'UPS987654321', expected: '2026-12-04' },
  { order: 'ORD-1004', customer: 'Becker Industries', status: 'Processing', total: 850, expected: '2026-12-06' },
];

export const invoices: Invoice[] = [
  { invoice: 'INV-1001', customer: 'Becker Industries', amount: 4250, paid: 0, status: 'Unpaid' },
  { invoice: 'INV-1002', customer: 'Carolina Manufacturing', amount: 1650, paid: 1650, status: 'Paid' },
  { invoice: 'INV-1003', customer: 'Atlantic Valve Company', amount: 2450, paid: 0, status: 'Unpaid' },
  { invoice: 'INV-1004', customer: 'Becker Industries', amount: 850, paid: 400, status: 'Partially Paid' },
];

export const inventory: InventoryRecord[] = [
  { sku: 'SCX75', location: 'Charlotte', onHand: 22, reserved: 4, available: 18 },
  { sku: 'SCX75', location: 'Raleigh', onHand: 8, reserved: 2, available: 6 },
];

export const demoTotals = {
  totalCustomers: 5,
  activeProducts: 6,
  totalOrders: 4,
  totalInvoices: 4,
  totalInvoiced: 9200,
  totalPaid: 2050,
  outstanding: 7150,
  overdue: 0,
};
