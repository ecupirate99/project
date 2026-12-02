import type { LucideIcon } from 'lucide-react';

interface Props { label: string; value: string; icon: LucideIcon; tone?: 'navy' | 'teal' | 'steel' | 'red' }

const tones = {
  navy: 'bg-navy/10 text-navy dark:bg-white/10 dark:text-white',
  teal: 'bg-teal/10 text-teal dark:bg-teal/20 dark:text-teal',
  steel: 'bg-steel/10 text-steel dark:bg-sky-400/15 dark:text-sky-300',
  red: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300',
};

export default function KPICard({ label, value, icon: Icon, tone = 'navy' }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-navy">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold text-slate-ink dark:text-white">{value}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
