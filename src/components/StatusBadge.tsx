const styles: Record<string, string> = {
  Shipped: 'bg-teal/10 text-teal dark:bg-teal/20',
  Paid: 'bg-teal/10 text-teal dark:bg-teal/20',
  Processing: 'bg-steel/10 text-steel dark:bg-sky-400/15 dark:text-sky-300',
  'Partially Paid': 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
  Unpaid: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300',
  Delayed: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] ?? 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300'}`}>
      {status}
    </span>
  );
}
