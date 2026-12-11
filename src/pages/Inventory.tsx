import DataTable from '../components/DataTable';
import { FallbackNotice, LiveDataControls, TableSkeleton } from '../components/LiveDataControls';
import { useLiveData } from '../hooks/useLiveData';
import { inventory as demoInventory } from '../data/demoData';

export default function Inventory() {
  const { data: rows, source, loading, error, refresh } = useLiveData('inventory', demoInventory);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {source === 'live'
            ? `${rows.length} inventory records`
            : 'Records supplied for SCX75 only. Other SKUs have not been provided.'}
        </p>
        <LiveDataControls source={source} loading={loading} onRefresh={refresh} />
      </div>
      <FallbackNotice error={error} />
      {loading && source === 'demo' ? (
        <TableSkeleton rows={4} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(r) => `${r.sku}-${r.location}`}
          columns={[
            { key: 'sku', header: 'SKU', render: (r) => <span className="font-medium">{r.sku}</span> },
            { key: 'location', header: 'Location', render: (r) => r.location },
            { key: 'onHand', header: 'On hand', align: 'right', render: (r) => r.onHand },
            { key: 'reserved', header: 'Reserved', align: 'right', render: (r) => r.reserved },
            { key: 'available', header: 'Available', align: 'right', render: (r) => <span className="font-semibold text-teal">{r.available}</span> },
          ]}
        />
      )}
    </div>
  );
}
