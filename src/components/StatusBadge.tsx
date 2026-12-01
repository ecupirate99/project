const styles: Record<string, string> = {
  Shipped: 'bg-teal/10 text-teal',
  Paid: 'bg-teal/10 text-teal',
  Processing: 'bg-steel/10 text-steel',
  'Partially Paid': 'bg-amber-100 text-amber-800',
  Unpaid: 'bg-slate-100 text-slate-700',
  Delayed: 'bg-red-50 text-red-700',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] ?? 'bg-slate-100 text-slate-700'}`}>
      {status}
    </span>
  );
}
