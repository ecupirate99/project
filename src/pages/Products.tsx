import DataTable from '../components/DataTable';
import DemoBadge from '../components/DemoBadge';
import { products } from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Products() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><p className="text-sm text-slate-600 dark:text-slate-300">{products.length} active products</p><DemoBadge /></div>
      <DataTable
        rows={products}
        rowKey={(r) => r.sku}
        columns={[
          { key: 'sku', header: 'SKU', render: (r) => <span className="font-medium">{r.sku}</span> },
          { key: 'product', header: 'Product', render: (r) => r.product },
          { key: 'category', header: 'Category', render: (r) => r.category },
          { key: 'price', header: 'Price', align: 'right', render: (r) => money(r.price) },
        ]}
      />
    </div>
  );
}
