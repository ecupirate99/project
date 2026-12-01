import {
  LayoutDashboard, MessageSquare, Users, ShoppingCart, Receipt,
  Warehouse, Package, Lightbulb, Settings, Info,
} from 'lucide-react';

export const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/ask', label: 'Ask Rivet', icon: MessageSquare },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/invoices', label: 'Invoices & Accounts Receivable', icon: Receipt },
  { to: '/inventory', label: 'Inventory', icon: Warehouse },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/samples', label: 'Sample Questions', icon: Lightbulb },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About Rivet', icon: Info },
];

export const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/ask': 'Ask Rivet',
  '/customers': 'Customers',
  '/orders': 'Orders',
  '/invoices': 'Invoices & Accounts Receivable',
  '/inventory': 'Inventory',
  '/products': 'Products',
  '/samples': 'Sample Questions',
  '/settings': 'Settings',
  '/about': 'About Rivet',
};
