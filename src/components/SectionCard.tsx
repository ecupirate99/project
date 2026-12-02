import type { ReactNode } from 'react';

export default function SectionCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-navy">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-navy dark:text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
