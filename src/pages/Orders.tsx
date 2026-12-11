import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import { FallbackNotice, LiveDataControls, TableSkeleton } from '../components/LiveDataControls';
import { useLiveData } from '../hooks/useLiveData';
import { orders as demoOrders } from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Orders() {
  const { data: rows, source, loading, error, refresh } = useLiveData('orders', demoOrders);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{rows.length} orders</p>
        <LiveDataControls source={source} loading={loading} onRefresh={refresh} />
      </div>
      <FallbackNotice error={error} />
      {loading && source === 'demo' ? (
        <TableSkeleton rows={4} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(r) => r.order}
          columns={[
            { key: 'order', header: 'Order', render: (r) => <span className="font-medium">{r.order}</span> },
            { key: 'customer', header: 'Customer', render: (r) => r.customer },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'expected', header: 'Expected', render: (r) => r.expected },
            { key: 'tracking', header: 'Tracking', render: (r) => r.tracking ? `${r.carrier ?? ''} ${r.tracking}`.trim() : '—' },
            { key: 'total', header: 'Total', align: 'right', render: (r) => money(r.total) },
          ]}
        />
      )}
    </div>
  );
}
