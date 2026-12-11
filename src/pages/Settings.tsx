import { useState } from 'react';
import { CheckCircle2, XCircle, Loader2, Info } from 'lucide-react';
import SectionCard from '../components/SectionCard';
import {
  getWebhookUrl,
  saveWebhookUrl,
  clearWebhookUrl,
  testConnection,
  isWebhookConfigured,
} from '../services/rivetApi';
import {
  getDataWebhookUrl,
  saveDataWebhookUrl,
  clearDataWebhookUrl,
  getDataSecret,
  saveDataSecret,
  clearDataSecret,
  testDataConnection,
  isDataWebhookConfigured,
} from '../services/dataApi';
import { setConnectionStatus } from '../components/ConnectionStatus';

export default function Settings() {
  const envUrl = (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined) ?? '';
  const [url, setUrl] = useState(getWebhookUrl());
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const envDataUrl = (import.meta.env.VITE_N8N_DATA_URL as string | undefined) ?? '';
  const envDataSecret = (import.meta.env.VITE_N8N_DATA_SECRET as string | undefined) ?? '';
  const [dataUrl, setDataUrl] = useState(getDataWebhookUrl());
  const [dataSecret, setDataSecret] = useState(getDataSecret());
  const [dataSaved, setDataSaved] = useState(false);
  const [dataTesting, setDataTesting] = useState(false);
  const [dataResult, setDataResult] = useState<{ ok: boolean; message: string } | null>(null);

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

  const saveData = () => {
    if (dataUrl.trim()) saveDataWebhookUrl(dataUrl);
    else clearDataWebhookUrl();
    saveDataSecret(dataSecret);
    setDataUrl(getDataWebhookUrl());
    setDataSecret(getDataSecret());
    setDataResult(null);
    setDataSaved(true);
    window.dispatchEvent(new Event('rivet:data-config'));
    setTimeout(() => setDataSaved(false), 2000);
  };

  const testData = async () => {
    if (dataUrl.trim()) {
      saveDataWebhookUrl(dataUrl);
      setDataUrl(getDataWebhookUrl());
    }
    saveDataSecret(dataSecret);
    setDataTesting(true);
    setDataResult(null);
    const res = await testDataConnection();
    setDataResult(res);
    window.dispatchEvent(new Event('rivet:data-config'));
    setDataTesting(false);
  };

  const clearData = () => {
    clearDataWebhookUrl();
    clearDataSecret();
    setDataUrl(envDataUrl);
    setDataSecret(envDataSecret);
    setDataResult(null);
    window.dispatchEvent(new Event('rivet:data-config'));
  };

  return (
    <div className="max-w-2xl space-y-6">
      <SectionCard title="n8n Chat Webhook (Ask Rivet)">
        <div className="space-y-4">
          <div>
            <label htmlFor="webhook" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Chat Webhook URL
            </label>
            <input
              id="webhook"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-n8n-domain.com/webhook/rivet-sales-assistant"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base focus:border-steel focus:outline-none focus:ring-2 focus:ring-steel/20 min-h-[48px] dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <p className="mt-2 text-xs text-slate-500">
              Use the Production webhook URL from your n8n AI Agent Webhook node. Never enter database credentials or service role keys here.
            </p>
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

      <SectionCard title="n8n Live Data Webhook (Dashboard & Tables)">
        <div className="space-y-4">
          <div>
            <label htmlFor="data-webhook" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Data Webhook URL
            </label>
            <input
              id="data-webhook"
              type="url"
              value={dataUrl}
              onChange={(e) => setDataUrl(e.target.value)}
              placeholder="https://your-n8n-domain.com/webhook/rivet-data"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base focus:border-steel focus:outline-none focus:ring-2 focus:ring-steel/20 min-h-[48px] dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="data-secret" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Shared secret (optional)
            </label>
            <input
              id="data-secret"
              type="password"
              value={dataSecret}
              onChange={(e) => setDataSecret(e.target.value)}
              placeholder="Matches body.secret check in n8n"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base focus:border-steel focus:outline-none focus:ring-2 focus:ring-steel/20 min-h-[48px] dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <p className="mt-2 text-xs text-slate-500">
              Queries the AI-free SQL views for Dashboard KPIs, Customers, Products, Orders, Invoices, and Inventory. Falls back to demo data if unavailable.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={saveData} className="rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy/90 min-h-[48px]">
              {dataSaved ? 'Saved' : 'Save data configuration'}
            </button>
            <button onClick={testData} disabled={dataTesting || (!isDataWebhookConfigured() && !dataUrl.trim())} className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white hover:bg-teal/90 disabled:opacity-50 min-h-[48px]">
              {dataTesting && <Loader2 className="h-4 w-4 animate-spin" />} Test live data
            </button>
            <button onClick={clearData} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 min-h-[48px] dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10">
              Clear
            </button>
          </div>

          {dataResult && (
            <div className={`flex items-start gap-3 rounded-xl p-4 text-sm ${dataResult.ok ? 'bg-teal/10 text-teal' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300'}`}>
              {dataResult.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0" />}
              <span>{dataResult.message}</span>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Environment variables">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          For deployments, set <code className="rounded bg-slate-100 px-1.5 py-0.5 text-navy dark:bg-white/10 dark:text-sky-200">VITE_N8N_WEBHOOK_URL</code> and{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-navy dark:bg-white/10 dark:text-sky-200">VITE_N8N_DATA_URL</code> (plus optional{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-navy dark:bg-white/10 dark:text-sky-200">VITE_N8N_DATA_SECRET</code>) in your hosting provider's environment settings or in a local{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">.env</code> file.
        </p>
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-white/5 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          Values in VITE_ variables are visible to anyone using the app. Never put database credentials or Supabase service role keys here.
        </p>
      </SectionCard>
    </div>
  );
}
