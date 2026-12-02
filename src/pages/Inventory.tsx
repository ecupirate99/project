import DataTable from '../components/DataTable';
import DemoBadge from '../components/DemoBadge';
import { inventory } from '../data/demoData';

export default function Inventory() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600 dark:text-slate-300">Records supplied for SCX75 only. Other SKUs have not been provided.</p>
        <DemoBadge />
      </div>
      <DataTable
        rows={inventory}
        rowKey={(r) => `${r.sku}-${r.location}`}
        columns={[
          { key: 'sku', header: 'SKU', render: (r) => <span className="font-medium">{r.sku}</span> },
          { key: 'location', header: 'Location', render: (r) => r.location },
          { key: 'onHand', header: 'On hand', align: 'right', render: (r) => r.onHand },
          { key: 'reserved', header: 'Reserved', align: 'right', render: (r) => r.reserved },
          { key: 'available', header: 'Available', align: 'right', render: (r) => <span className="font-semibold text-teal">{r.available}</span> },
        ]}
      />
    </div>
  );
}
