import DataTable from '../components/DataTable';
import DemoBadge from '../components/DemoBadge';
import { customers } from '../data/demoData';

export default function Customers() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><p className="text-sm text-slate-600 dark:text-slate-300">{customers.length} customers</p><DemoBadge /></div>
      <DataTable
        rows={customers}
        rowKey={(r) => r.code}
        columns={[
          { key: 'code', header: 'Code', render: (r) => r.code },
          { key: 'company', header: 'Company', render: (r) => r.company },
          { key: 'contact', header: 'Contact', render: (r) => r.contact },
          { key: 'city', header: 'City', render: (r) => r.city },
        ]}
      />
    </div>
  );
}
