import { useEffect, useState } from 'react';
import { isWebhookConfigured, getWebhookUrl, WEBHOOK_STORAGE_KEY } from '../services/rivetApi';

export type Status = 'demo' | 'connected' | 'error' | 'untested';

const labels: Record<Status, { text: string; dot: string }> = {
  demo: { text: 'Demo mode', dot: 'bg-amber-400' },
  untested: { text: 'Not tested', dot: 'bg-slate-400' },
  connected: { text: 'n8n connected', dot: 'bg-teal' },
  error: { text: 'Connection error', dot: 'bg-red-500' },
};

export function useConnectionStatus(): Status {
  const [status, setStatus] = useState<Status>('demo');
  useEffect(() => {
    const read = () => {
      const s = (localStorage.getItem('rivet.connectionStatus') as Status | null) ?? null;
      if (!isWebhookConfigured()) setStatus('demo');
      else setStatus(s ?? 'untested');
    };
    read();
    window.addEventListener('rivet:status', read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener('rivet:status', read);
      window.removeEventListener('storage', read);
    };
  }, []);
  return status;
}

export function setConnectionStatus(s: Status) {
  localStorage.setItem('rivet.connectionStatus', s);
  window.dispatchEvent(new Event('rivet:status'));
}

export default function ConnectionStatus() {
  const status = useConnectionStatus();
  const { text, dot } = labels[status];
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-ink dark:border-white/10 dark:bg-white/5 dark:text-white" title={getWebhookUrl() || WEBHOOK_STORAGE_KEY}>
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      <span className="hidden sm:inline">{text}</span>
    </div>
  );
}
