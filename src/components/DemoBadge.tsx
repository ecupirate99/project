import { useConnectionStatus } from './ConnectionStatus';
import { isDataWebhookConfigured } from '../services/dataApi';
import type { DataSource } from '../types';

/**
 * Adaptive data badge.
 *
 * - source === 'live':            teal  "Live data"
 * - loading (initial fetch):      slate "Loading live data..."
 * - demo with Ask Rivet wired:    teal  "Sample data · live answers in Ask Rivet"
 * - demo / fallback:              amber "Demo data: not live"
 */
const LIVE_TEXT = 'Live data';
const DEMO_TEXT = 'Demo data: not live';
const CONFIGURED_TEXT = 'Sample data · live answers in Ask Rivet';

interface Props {
  source?: DataSource;
  loading?: boolean;
  text?: string;
}

export default function DemoBadge({ source, loading, text }: Props) {
  const chatStatus = useConnectionStatus();

  if (text) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
        {text}
      </span>
    );
  }

  if (source === 'live') {
    return (
      <span
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-semibold text-teal dark:bg-teal/20"
        title="Showing live records from your connected database."
      >
        <span className="h-1.5 w-1.5 rounded-full bg-teal" />
        {LIVE_TEXT}
      </span>
    );
  }

  if (loading) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
        Loading live data...
      </span>
    );
  }

  const chatOnly = chatStatus !== 'demo' && !isDataWebhookConfigured();
  const label = chatOnly ? CONFIGURED_TEXT : DEMO_TEXT;

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        chatOnly
          ? 'bg-teal/10 text-teal dark:bg-teal/20'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
      }`}
      title={
        chatOnly
          ? 'These tables are sample records. Ask Rivet for live answers, or configure a Data Webhook in Settings.'
          : 'Showing sample records. Connect the data webhook in Settings for live database records.'
      }
    >
      {label}
    </span>
  );
}
