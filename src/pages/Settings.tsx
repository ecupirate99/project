import { useState } from 'react';
import { CheckCircle2, XCircle, Loader2, Info } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import { getWebhookUrl, saveWebhookUrl, clearWebhookUrl, testConnection, isWebhookConfigured } from '../services/rivetApi';
import { setConnectionStatus } from '../components/ConnectionStatus';

export default function Settings() {
  const envUrl = (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined) ?? '';
  const [url, setUrl] = useState(getWebhookUrl());
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const save = () => {
    if (url.trim()) saveWebhookUrl(url);
    else clearWebhookUrl();
    setUrl(getWebhookUrl());
    setConnectionStatus('untested');
    setResult(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const test = async () => {
    if (url.trim()) {
      saveWebhookUrl(url);
      setUrl(getWebhookUrl());
    }
    setTesting(true);
    setResult(null);
    const res = await testConnection();
    setResult(res);
    setConnectionStatus(res.ok ? 'connected' : 'error');
    setTesting(false);
  };

  const clear = () => {
    clearWebhookUrl();
    setUrl(envUrl);
    setResult(null);
    setConnectionStatus('untested');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <SectionCard title="n8n Webhook Connection">
        <div className="space-y-4">
          <div>
            <label htmlFor="webhook" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Webhook URL</label>
            <input
              id="webhook"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-n8n-domain.com/webhook/rivet-sales-assistant"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base focus:border-steel focus:outline-none focus:ring-2 focus:ring-steel/20 min-h-[48px] dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <p className="mt-2 text-xs text-slate-500">Use the Production webhook URL from your n8n Webhook node. Never enter database credentials or service role keys here.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={save} className="rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy/90 min-h-[48px]">
              {saved ? 'Saved' : 'Save configuration'}
            </button>
            <button onClick={test} disabled={testing || (!isWebhookConfigured() && !url.trim())} className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white hover:bg-teal/90 disabled:opacity-50 min-h-[48px]">
              {testing && <Loader2 className="h-4 w-4 animate-spin" />} Test connection
            </button>
            <button onClick={clear} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 min-h-[48px] dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10">
              Clear configuration
            </button>
          </div>

          {result && (
            <div className={`flex items-start gap-3 rounded-xl p-4 text-sm ${result.ok ? 'bg-teal/10 text-teal' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300'}`}>
              {result.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0" />}
              <span>{result.message}</span>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Environment variable">
        <p className="text-sm text-slate-600 dark:text-slate-300">For deployments, set <code className="rounded bg-slate-100 px-1.5 py-0.5 text-navy dark:bg-white/10 dark:text-sky-200">VITE_N8N_WEBHOOK_URL</code> in your hosting provider's environment settings or in a local <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">.env</code> file.</p>
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-white/5 dark:text-slate-300"><Info className="mt-0.5 h-4 w-4 shrink-0" />Values in VITE_ variables are visible to anyone using the app. Only put the webhook URL there, never credentials.</p>
      </SectionCard>
    </div>
  );
}