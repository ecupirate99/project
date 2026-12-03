import { useConnectionStatus } from './ConnectionStatus';

/**
 * Adaptive data badge.
 *
 * The data pages always render the built-in sample dataset; only Ask Rivet
 * queries n8n. The badge says so honestly, based on the current connection:
 *  - demo mode:  "Demo data: not live"
 *  - configured: "Sample data · live answers in Ask Rivet"
 */
const DEMO_TEXT = 'Demo data: not live';
const CONFIGURED_TEXT = 'Sample data · live answers in Ask Rivet';

export default function DemoBadge({ text }: { text?: string }) {
  const status = useConnectionStatus();
  const label = text ?? (status === 'demo' ? DEMO_TEXT : CONFIGURED_TEXT);
  const connected = label === CONFIGURED_TEXT;
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        connected
          ? 'bg-teal/10 text-teal dark:bg-teal/20'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
      }`}
      title={connected ? 'These tables are sample records. Ask Rivet for live answers from your data.' : 'Connect n8n in Settings to enable live answers.'}
    >
      {label}
    </span>
  );
}
