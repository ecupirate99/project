import DataTable from '../components/DataTable';
import DemoBadge from '../components/DemoBadge';
import StatusBadge from '../components/StatusBadge';
import { orders } from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Orders() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><p className="text-sm text-slate-600 dark:text-slate-300">{orders.length} orders</p><DemoBadge /></div>
      <DataTable
        rows={orders}
        rowKey={(r) => r.order}
        columns={[
          { key: 'order', header: 'Order', render: (r) => <span className="font-medium">{r.order}</span> },
          { key: 'customer', header: 'Customer', render: (r) => r.customer },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'expected', header: 'Expected', render: (r) => r.expected },
          { key: 'tracking', header: 'Tracking', render: (r) => r.tracking ? `${r.carrier} ${r.tracking}` : '—' },
          { key: 'total', header: 'Total', align: 'right', render: (r) => money(r.total) },
        ]}
      />
    </div>
  );
}
