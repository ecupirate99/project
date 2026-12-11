import DataTable from '../components/DataTable';
import { FallbackNotice, LiveDataControls, TableSkeleton } from '../components/LiveDataControls';
import { useLiveData } from '../hooks/useLiveData';
import { customers as demoCustomers } from '../data/demoData';

export default function Customers() {
  const { data: rows, source, loading, error, refresh } = useLiveData('customers', demoCustomers);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{rows.length} customers</p>
        <LiveDataControls source={source} loading={loading} onRefresh={refresh} />
      </div>
      <FallbackNotice error={error} />
      {loading && source === 'demo' ? (
        <TableSkeleton rows={5} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Code', render: (r) => r.code },
            { key: 'company', header: 'Company', render: (r) => r.company },
            { key: 'contact', header: 'Contact', render: (r) => r.contact },
            { key: 'city', header: 'City', render: (r) => r.city },
          ]}
        />
      )}
    </div>
  );
}
