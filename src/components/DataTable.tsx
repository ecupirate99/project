import type { ReactNode } from 'react';

export interface Column<T> { key: string; header: string; render: (row: T) => ReactNode; align?: 'left' | 'right' }

interface Props<T> { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string }

/** Desktop: table. Mobile: stacked compact cards. */
export default function DataTable<T>({ columns, rows, rowKey }: Props<T>) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`px-4 py-3 font-semibold ${c.align === 'right' ? 'text-right' : ''}`}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-slate-50">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-slate-ink ${c.align === 'right' ? 'text-right tabular-nums' : ''}`}>{c.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div key={rowKey(row)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {columns.map((c) => (
              <div key={c.key} className="flex items-center justify-between gap-4 py-1 text-sm">
                <span className="text-slate-500">{c.header}</span>
                <span className="text-right font-medium text-slate-ink">{c.render(row)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
