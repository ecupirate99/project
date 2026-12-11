import DataTable from '../components/DataTable';
import { FallbackNotice, LiveDataControls, TableSkeleton } from '../components/LiveDataControls';
import { useLiveData } from '../hooks/useLiveData';
import { products as demoProducts } from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Products() {
  const { data: rows, source, loading, error, refresh } = useLiveData('products', demoProducts);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{rows.length} active products</p>
        <LiveDataControls source={source} loading={loading} onRefresh={refresh} />
      </div>
      <FallbackNotice error={error} />
      {loading && source === 'demo' ? (
        <TableSkeleton rows={5} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(r) => r.sku}
          columns={[
            { key: 'sku', header: 'SKU', render: (r) => <span className="font-medium">{r.sku}</span> },
            { key: 'product', header: 'Product', render: (r) => r.product },
            { key: 'category', header: 'Category', render: (r) => r.category },
            { key: 'price', header: 'Price', align: 'right', render: (r) => money(r.price) },
          ]}
        />
      )}
    </div>
  );
}
