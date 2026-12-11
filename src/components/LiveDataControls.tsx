import { RefreshCw, AlertTriangle } from 'lucide-react';
import DemoBadge from './DemoBadge';
import { isDataWebhookConfigured } from '../services/dataApi';
import type { DataSource } from '../types';

interface BadgeControlsProps {
  source: DataSource;
  loading: boolean;
  onRefresh: () => void;
}

export function LiveDataControls({ source, loading, onRefresh }: BadgeControlsProps) {
  const showRefresh = isDataWebhookConfigured();
  return (
    <div className="flex items-center gap-2">
      {showRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh live data"
          aria-label="Refresh live data"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      )}
      <DemoBadge source={source} loading={loading} />
    </div>
  );
}

export function FallbackNotice({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        Could not load live data ({error}). Showing demonstration records as fallback.
      </span>
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-navy">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-9 animate-pulse rounded-lg bg-slate-100 dark:bg-white/5" />
        ))}
      </div>
    </div>
  );
}
