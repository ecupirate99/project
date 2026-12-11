import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Package,
  ShoppingCart,
  Receipt,
  DollarSign,
  Wallet,
  AlertCircle,
  Scale,
  MessageSquare,
  Warehouse,
  Eye,
  ArrowRight,
  Database,
} from 'lucide-react';
import KPICard from '../components/KPICard';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import { FallbackNotice, LiveDataControls } from '../components/LiveDataControls';
import { useLiveData } from '../hooks/useLiveData';
import {
  demoTotals,
  orders as demoOrders,
  invoices as demoInvoices,
  inventory as demoInventory,
} from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Dashboard() {
  const summary = useLiveData('summary', demoTotals);
  const ordersRes = useLiveData('orders', demoOrders);
  const invoicesRes = useLiveData('invoices', demoInvoices);
  const inventoryRes = useLiveData('inventory', demoInventory);

  const loading = summary.loading || ordersRes.loading || invoicesRes.loading || inventoryRes.loading;
  const isLive = summary.source === 'live';
  const firstError = summary.error || ordersRes.error || invoicesRes.error || inventoryRes.error;

  const refreshAll = () => {
    summary.refresh();
    ordersRes.refresh();
    invoicesRes.refresh();
    inventoryRes.refresh();
  };

  const balances = useMemo(() => {
    const byCustomer = new Map<string, number>();
    for (const inv of invoicesRes.data) {
      const owed = Math.max(0, inv.amount - inv.paid);
      if (owed > 0) {
        byCustomer.set(inv.customer, (byCustomer.get(inv.customer) ?? 0) + owed);
      }
    }
    return [...byCustomer.entries()]
      .map(([company, owed]) => ({ company, owed }))
      .sort((a, b) => b.owed - a.owed)
      .slice(0, 5);
  }, [invoicesRes.data]);

  const recentOrders = useMemo(() => ordersRes.data.slice(0, 6), [ordersRes.data]);
  const inventoryPreview = useMemo(() => inventoryRes.data.slice(0, 6), [inventoryRes.data]);
  const singleSku = useMemo(() => {
    const skus = new Set(inventoryRes.data.map((r) => r.sku));
    return skus.size === 1 ? [...skus][0] : null;
  }, [inventoryRes.data]);

  const totals = summary.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-navy dark:text-white">Good day, Book Alts Industrial</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Snapshot of customers, orders, invoices, and inventory.</p>
        </div>
        <LiveDataControls source={summary.source} loading={loading} onRefresh={refreshAll} />
      </div>

      <FallbackNotice error={firstError} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard label="Total Customers" value={String(totals.totalCustomers)} icon={Users} />
        <KPICard label="Active Products" value={String(totals.activeProducts)} icon={Package} tone="steel" />
        <KPICard label="Total Orders" value={String(totals.totalOrders)} icon={ShoppingCart} tone="steel" />
        <KPICard label="Total Invoices" value={String(totals.totalInvoices)} icon={Receipt} tone="steel" />
        <KPICard label="Total Invoiced" value={money(totals.totalInvoiced)} icon={DollarSign} tone="teal" />
        <KPICard label="Total Payments" value={money(totals.totalPaid)} icon={Wallet} tone="teal" />
        <KPICard label="Outstanding Balance" value={money(totals.outstanding)} icon={Scale} tone="navy" />
        <KPICard label="Overdue Balance" value={money(totals.overdue)} icon={AlertCircle} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Accounts Receivable Overview" action={<Link to="/invoices" className="text-sm font-medium text-steel hover:underline">View all</Link>}>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-slate-500 dark:text-slate-400">Total outstanding</dt><dd className="text-lg font-semibold text-navy dark:text-white">{money(totals.outstanding)}</dd></div>
            <div><dt className="text-slate-500 dark:text-slate-400">Total collected</dt><dd className="text-lg font-semibold text-teal">{money(totals.totalPaid)}</dd></div>
            <div><dt className="text-slate-500 dark:text-slate-400">Overdue balance</dt><dd className="text-lg font-semibold text-slate-ink dark:text-white">{money(totals.overdue)}</dd></div>
          </dl>
          <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Customers with balances</p>
          {balances.length === 0 ? (
            <p className="py-2 text-sm text-slate-500 dark:text-slate-400">No open balances.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/10">
              {balances.map((b) => (
                <li key={b.company} className="flex justify-between py-2.5 text-sm">
                  <span>{b.company}</span><span className="font-semibold tabular-nums">{money(b.owed)}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title={singleSku ? `Inventory Overview: ${singleSku}` : 'Inventory Overview'} action={<Link to="/inventory" className="text-sm font-medium text-steel hover:underline">View all</Link>}>
          <div className="grid grid-cols-2 gap-3">
            {inventoryPreview.map((r) => (
              <div key={`${r.sku}-${r.location}`} className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {singleSku ? r.location : `${r.sku} · ${r.location}`}
                </p>
                <p className="mt-1 text-2xl font-semibold text-navy dark:text-white">{r.available}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">available · {r.onHand} on hand</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Recent Orders" action={<Link to="/orders" className="text-sm font-medium text-steel hover:underline">View all</Link>}>
        <ul className="divide-y divide-slate-100 dark:divide-white/10">
          {recentOrders.map((o) => (
            <li key={o.order} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-medium text-slate-ink dark:text-white">{o.order}</p>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">{o.customer}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <span className="w-20 text-right font-semibold tabular-nums">{money(o.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Quick Actions">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { to: '/ask', label: 'Ask Rivet', icon: MessageSquare, primary: true },
            { to: '/customers', label: 'View Customers', icon: Users },
            { to: '/orders', label: 'View Orders', icon: ShoppingCart },
            { to: '/invoices', label: 'View Invoices', icon: Receipt },
            { to: '/inventory', label: 'Check Inventory', icon: Warehouse },
          ].map(({ to, label, icon: Icon, primary }) => (
            <Link key={to} to={to} className={`flex min-h-[52px] items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
              primary ? 'bg-teal text-white hover:bg-teal/90' : 'border border-slate-200 bg-white text-navy hover:border-steel dark:border-white/10 dark:bg-white/5 dark:text-white'
            }`}>
              <span className="flex items-center gap-2"><Icon className="h-4 w-4" />{label}</span>
              <ArrowRight className="h-4 w-4 opacity-60" />
            </Link>
          ))}
        </div>
      </SectionCard>

      <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        {isLive ? (
          <>
            <Database className="h-3.5 w-3.5 text-teal" />
            All figures on this page are live records from your connected database.
          </>
        ) : (
          <>
            <Eye className="h-3.5 w-3.5" />
            All figures on this page are demonstration data until the live data webhook is connected.
          </>
        )}
      </p>
    </div>
  );
}
