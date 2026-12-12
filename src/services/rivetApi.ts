/**
 * Rivet webhook integration.
 *
 * The browser sends the question to an n8n Webhook node. The n8n workflow
 * runs the existing AI Agent, which queries the database server-side. No
 * database keys or service role keys ever reach this file.
 *
 * Configure the URL via VITE_N8N_WEBHOOK_URL in .env, or in the Settings page
 * (stored in localStorage, which is a per-browser convenience only).
 */

export const WEBHOOK_STORAGE_KEY = 'rivet.n8nWebhookUrl';
const REQUEST_TIMEOUT_MS = 60000;

export class RivetApiError extends Error {
  constructor(message: string, public kind: 'not_configured' | 'network' | 'timeout' | 'http' | 'parse') {
    super(message);
    this.name = 'RivetApiError';
  }
}

function normalizeWebhookUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Returns the webhook URL the user explicitly configured (localStorage or env),
 * or null when none is set. The `/api/ask` fallback is only a convenience
 * default for `getWebhookUrl()` — it is not treated as a real configuration.
 */
function configuredWebhookUrl(): string | null {
  const fromStorage = typeof localStorage !== 'undefined' ? localStorage.getItem(WEBHOOK_STORAGE_KEY) : null;
  const fromEnv = import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined;
  const normalized = normalizeWebhookUrl(fromStorage || fromEnv || '');
  return normalized || null;
}

export function getWebhookUrl(): string {
  return configuredWebhookUrl() ?? '/api/ask';
}

export function isWebhookConfigured(): boolean {
  return configuredWebhookUrl() !== null;
}

export function saveWebhookUrl(url: string): void {
  localStorage.setItem(WEBHOOK_STORAGE_KEY, normalizeWebhookUrl(url));
}

export function clearWebhookUrl(): void {
  localStorage.removeItem(WEBHOOK_STORAGE_KEY);
}

/** Extracts readable text from the response formats n8n commonly returns. */
export function extractAnswer(payload: unknown): string {
  if (typeof payload === 'string') return payload.trim();

  if (Array.isArray(payload)) {
    const first = payload[0];
    if (first && typeof first === 'object') return extractAnswer(first);
    throw new RivetApiError('Received an empty response from n8n.', 'parse');
  }

  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.output === 'string') return obj.output.trim();
    if (typeof obj.response === 'string') return obj.response.trim();
    if (typeof obj.text === 'string') return obj.text.trim();
  }

  throw new RivetApiError(
    'The n8n response did not contain a readable "output" or "response" field.',
    'parse'
  );
}

export interface AskOptions {
  question: string;
  sessionId: string;
}

export async function askRivet({ question, sessionId }: AskOptions): Promise<string> {
  const url = getWebhookUrl();
  if (!url) {
    throw new RivetApiError('The n8n webhook is not configured.', 'not_configured');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatInput: question, sessionId }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new RivetApiError('The request timed out. The n8n workflow may be slow or offline.', 'timeout');
    }
    throw new RivetApiError(
      'Could not reach the n8n webhook. Check the URL, that the workflow is active, and that CORS allows this site.',
      'network'
    );
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    throw new RivetApiError(`n8n returned an error (HTTP ${res.status}).`, 'http');
  }

  const text = await res.text();

  // Try JSON first, regardless of the declared content-type — n8n sometimes
  // labels error pages as application/json.
  try {
    const payload = JSON.parse(text);
    return extractAnswer(payload);
  } catch {
    // not valid JSON — fall through
  }

  if (!text.trim()) {
    throw new RivetApiError(
      'n8n returned an empty response. Check the workflow executions in n8n — a node is likely failing before the Respond to Webhook step.',
      'parse'
    );
  }

  if (text.trim().startsWith('<')) {
    throw new RivetApiError(
      'n8n returned an HTML error page instead of JSON. The webhook URL may be wrong, the workflow inactive, or an n8n error page was served. Check your n8n execution logs.',
      'parse'
    );
  }

  return extractAnswer(text);
}

export async function testConnection(): Promise<{ ok: boolean; message: string }> {
  try {
    const answer = await askRivet({
      question: 'Connection test. Reply with OK.',
      sessionId: 'connection-test',
    });
    return { ok: true, message: answer ? 'Connected. n8n responded successfully.' : 'Connected, but the response was empty.' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error.';
    return { ok: false, message };
  }
}

export function newSessionId(): string {
  return `rivet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}