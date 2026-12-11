/**
 * Rivet live data integration.
 *
 * Queries an AI-free n8n data webhook (backed by SQL views) so the Dashboard
 * and entity pages display the same live records as Ask Rivet.
 *
 * Configure via VITE_N8N_DATA_URL / VITE_N8N_DATA_SECRET in .env, or in
 * Settings (stored in localStorage per browser).
 */

import type {
  Customer,
  DashboardSummary,
  DataEntityType,
  InventoryRecord,
  Invoice,
  Order,
  Product,
} from '../types';

export const DATA_WEBHOOK_STORAGE_KEY = 'rivet.n8nDataUrl';
export const DATA_SECRET_STORAGE_KEY = 'rivet.n8nDataSecret';
const REQUEST_TIMEOUT_MS = 10000;

export interface EntityTypeMap {
  customers: Customer[];
  products: Product[];
  orders: Order[];
  invoices: Invoice[];
  inventory: InventoryRecord[];
  summary: DashboardSummary;
}

export class DataApiError extends Error {
  constructor(
    message: string,
    public kind: 'not_configured' | 'network' | 'timeout' | 'http' | 'parse'
  ) {
    super(message);
    this.name = 'DataApiError';
  }
}

function normalizeWebhookUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function getDataWebhookUrl(): string {
  const fromStorage =
    typeof localStorage !== 'undefined' ? localStorage.getItem(DATA_WEBHOOK_STORAGE_KEY) : null;
  const fromEnv = import.meta.env.VITE_N8N_DATA_URL as string | undefined;
  return normalizeWebhookUrl(fromStorage || fromEnv || '/api/data');
}

export function isDataWebhookConfigured(): boolean {
  return getDataWebhookUrl().length > 0;
}

export function saveDataWebhookUrl(url: string): void {
  localStorage.setItem(DATA_WEBHOOK_STORAGE_KEY, normalizeWebhookUrl(url));
}

export function clearDataWebhookUrl(): void {
  localStorage.removeItem(DATA_WEBHOOK_STORAGE_KEY);
}

export function getDataSecret(): string {
  const fromStorage =
    typeof localStorage !== 'undefined' ? localStorage.getItem(DATA_SECRET_STORAGE_KEY) : null;
  const fromEnv = import.meta.env.VITE_N8N_DATA_SECRET as string | undefined;
  return (fromStorage ?? fromEnv ?? '').trim();
}

export function saveDataSecret(secret: string): void {
  const trimmed = secret.trim();
  if (trimmed) localStorage.setItem(DATA_SECRET_STORAGE_KEY, trimmed);
  else localStorage.removeItem(DATA_SECRET_STORAGE_KEY);
}

export function clearDataSecret(): void {
  localStorage.removeItem(DATA_SECRET_STORAGE_KEY);
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/[$,\s]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toStr(value: unknown): string {
  return value == null ? '' : String(value).trim();
}

function toOptionalStr(value: unknown): string | undefined {
  const s = toStr(value);
  return s ? s : undefined;
}

function normalizeOrderStatus(value: unknown): Order['status'] {
  const raw = toStr(value).toLowerCase();
  if (raw === 'shipped') return 'Shipped';
  if (raw === 'delayed') return 'Delayed';
  return 'Processing';
}

function normalizeInvoiceStatus(value: unknown, amount: number, paid: number): Invoice['status'] {
  const raw = toStr(value).toLowerCase();
  if (raw === 'paid') return 'Paid';
  if (raw === 'partially paid' || raw === 'partial') return 'Partially Paid';
  if (raw === 'unpaid') return 'Unpaid';
  if (paid >= amount && amount > 0) return 'Paid';
  if (paid > 0) return 'Partially Paid';
  return 'Unpaid';
}

type RecordRow = Record<string, unknown>;

const rowNormalizers = {
  customers: (r: RecordRow): Customer => ({
    code: toStr(r.code ?? r.customer_code),
    company: toStr(r.company ?? r.company_name),
    contact: toStr(r.contact ?? r.contact_name),
    city: toStr(r.city),
  }),
  products: (r: RecordRow): Product => ({
    sku: toStr(r.sku),
    product: toStr(r.product ?? r.product_name),
    category: toStr(r.category),
    price: toNumber(r.price ?? r.unit_price),
  }),
  orders: (r: RecordRow): Order => ({
    order: toStr(r.order ?? r.order_number),
    customer: toStr(r.customer ?? r.company_name),
    status: normalizeOrderStatus(r.status),
    total: toNumber(r.total ?? r.total_amount),
    carrier: toOptionalStr(r.carrier),
    tracking: toOptionalStr(r.tracking ?? r.tracking_number),
    expected: toStr(r.expected ?? r.expected_delivery),
  }),
  invoices: (r: RecordRow): Invoice => {
    const amount = toNumber(r.amount ?? r.total_amount);
    const paid = toNumber(r.paid ?? r.amount_paid);
    return {
      invoice: toStr(r.invoice ?? r.invoice_number),
      customer: toStr(r.customer ?? r.company_name),
      amount,
      paid,
      status: normalizeInvoiceStatus(r.status, amount, paid),
    };
  },
  inventory: (r: RecordRow): InventoryRecord => {
    const onHand = toNumber(r.onHand ?? r.on_hand);
    const reserved = toNumber(r.reserved ?? r.reserved_qty);
    const available =
      r.available !== undefined && r.available !== null ? toNumber(r.available) : onHand - reserved;
    return {
      sku: toStr(r.sku),
      location: toStr(r.location),
      onHand,
      reserved,
      available,
    };
  },
  summary: (r: RecordRow): DashboardSummary => ({
    totalCustomers: toNumber(r.totalCustomers ?? r.total_customers),
    activeProducts: toNumber(r.activeProducts ?? r.active_products),
    totalOrders: toNumber(r.totalOrders ?? r.total_orders),
    totalInvoices: toNumber(r.totalInvoices ?? r.total_invoices),
    totalInvoiced: toNumber(r.totalInvoiced ?? r.total_invoiced),
    totalPaid: toNumber(r.totalPaid ?? r.total_paid),
    outstanding: toNumber(r.outstanding),
    overdue: toNumber(r.overdue),
  }),
};

/** Extracts an array of row objects from common n8n webhook response shapes. */
export function extractRows(payload: unknown): RecordRow[] {
  if (Array.isArray(payload)) {
    if (payload.length === 1 && payload[0] && typeof payload[0] === 'object') {
      const first = payload[0] as Record<string, unknown>;
      if (Array.isArray(first.rows)) return extractRows(first);
    }
    return payload.filter((item): item is RecordRow => Boolean(item) && typeof item === 'object');
  }

  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (obj.ok === false) {
      const msg = toStr(obj.error ?? obj.message) || 'n8n data workflow reported an error.';
      throw new DataApiError(msg, 'http');
    }
    if (Array.isArray(obj.rows)) {
      return obj.rows.filter((item): item is RecordRow => Boolean(item) && typeof item === 'object');
    }
    if (Array.isArray(obj.data)) {
      return obj.data.filter((item): item is RecordRow => Boolean(item) && typeof item === 'object');
    }
    if ('totalCustomers' in obj || 'total_customers' in obj) {
      return [obj];
    }
  }

  throw new DataApiError('The n8n data response did not contain a valid "rows" array.', 'parse');
}

async function postDataRequest(type: DataEntityType, signal?: AbortSignal): Promise<RecordRow[]> {
  const url = getDataWebhookUrl();
  if (!url) {
    throw new DataApiError('The n8n data webhook is not configured.', 'not_configured');
  }

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const secret = getDataSecret();
  const body: Record<string, string> = { type };
  if (secret) body.secret = secret;

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new DataApiError('The data request timed out.', 'timeout');
    }
    throw new DataApiError(
      'Could not reach the n8n data webhook. Check the URL, workflow status, and CORS settings.',
      'network'
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }

  if (!res.ok) {
    throw new DataApiError(`n8n data endpoint returned HTTP ${res.status}.`, 'http');
  }

  const text = await res.text();
  if (!text.trim()) {
    throw new DataApiError('n8n data endpoint returned an empty response.', 'parse');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    if (text.trim().startsWith('<')) {
      throw new DataApiError('n8n data endpoint returned an HTML error page instead of JSON.', 'parse');
    }
    throw new DataApiError('n8n data endpoint returned invalid JSON.', 'parse');
  }

  return extractRows(parsed);
}

export async function fetchRows<K extends Exclude<DataEntityType, 'summary'>>(
  type: K,
  signal?: AbortSignal
): Promise<EntityTypeMap[K]> {
  const rawRows = await postDataRequest(type, signal);
  const normalize = rowNormalizers[type] as (row: RecordRow) => EntityTypeMap[K][number];
  return rawRows.map(normalize) as EntityTypeMap[K];
}

export async function fetchSummary(signal?: AbortSignal): Promise<DashboardSummary> {
  const rawRows = await postDataRequest('summary', signal);
  if (rawRows.length === 0) {
    throw new DataApiError('Summary view returned no rows.', 'parse');
  }
  return rowNormalizers.summary(rawRows[0]);
}

export async function fetchLiveEntity<K extends DataEntityType>(
  type: K,
  signal?: AbortSignal
): Promise<EntityTypeMap[K]> {
  if (type === 'summary') {
    return (await fetchSummary(signal)) as EntityTypeMap[K];
  }
  return (await fetchRows(type, signal)) as EntityTypeMap[K];
}

export async function testDataConnection(): Promise<{ ok: boolean; message: string }> {
  try {
    const summary = await fetchSummary();
    return {
      ok: true,
      message: `Connected. Live summary loaded (${summary.totalCustomers} customers, ${summary.totalOrders} orders).`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error.';
    return { ok: false, message };
  }
}
