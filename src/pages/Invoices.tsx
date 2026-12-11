import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import SectionCard from '../components/SectionCard';
import { FallbackNotice, LiveDataControls, TableSkeleton } from '../components/LiveDataControls';
import { useLiveData } from '../hooks/useLiveData';
import { invoices as demoInvoices, demoTotals } from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Invoices() {
  const invoicesRes = useLiveData('invoices', demoInvoices);
  const summaryRes = useLiveData('summary', demoTotals);

  const loading = invoicesRes.loading || summaryRes.loading;
  const source = invoicesRes.source === 'live' && summaryRes.source === 'live' ? 'live' : 'demo';
  const error = invoicesRes.error || summaryRes.error;
  const totals = summaryRes.data;

  const refresh = () => {
    invoicesRes.refresh();
    summaryRes.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">Accounts receivable</p>
        <LiveDataControls source={source} loading={loading} onRefresh={refresh} />
      </div>
      <FallbackNotice error={error} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SectionCard title="Total Outstanding"><p className="text-2xl font-semibold text-navy dark:text-white">{money(totals.outstanding)}</p></SectionCard>
        <SectionCard title="Total Collected"><p className="text-2xl font-semibold text-teal">{money(totals.totalPaid)}</p></SectionCard>
        <SectionCard title="Overdue"><p className="text-2xl font-semibold text-slate-ink dark:text-white">{money(totals.overdue)}</p></SectionCard>
      </div>
      {invoicesRes.loading && invoicesRes.source === 'demo' ? (
        <TableSkeleton rows={4} />
      ) : (
        <DataTable
          rows={invoicesRes.data}
          rowKey={(r) => r.invoice}
          columns={[
            { key: 'invoice', header: 'Invoice', render: (r) => <span className="font-medium">{r.invoice}</span> },
            { key: 'customer', header: 'Customer', render: (r) => r.customer },
            { key: 'amount', header: 'Amount', align: 'right', render: (r) => money(r.amount) },
            { key: 'paid', header: 'Paid', align: 'right', render: (r) => money(r.paid) },
            { key: 'balance', header: 'Balance', align: 'right', render: (r) => money(r.amount - r.paid) },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}
    </div>
  );
}
