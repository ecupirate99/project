/**
 * Keyword-based helper for chat UX signals.
 *
 * #3 Loading states: turn the user's question into a short "what Rivet is
 * doing" status line shown while waiting for the n8n reply.
 */

interface Topic {
  keywords: RegExp;
  loading: string;
}

const TOPICS: Topic[] = [
  {
    keywords: /invoice|billing|payment|paid|outstanding|overdue|balance|receivab|owe|unpaid/i,
    loading: 'Checking invoice and payment records…',
  },
  {
    keywords: /order|purchase|sale|shipped|fulfil|fulfill|quote/i,
    loading: 'Looking through recent orders…',
  },
  {
    keywords: /customer|client|account|contact/i,
    loading: 'Searching customer records…',
  },
  {
    keywords: /inventory|stock|warehouse|location|available|on hand|restock|low/i,
    loading: 'Checking stock levels…',
  },
  {
    keywords: /product|sku|item|price|pricing|catalog/i,
    loading: 'Looking up product details…',
  },
];

const DEFAULT_LOADING = 'Reviewing business records…';

/** Short status line describing what Rivet is doing for this question. */
export function getLoadingStatus(question: string): string {
  return TOPICS.find((t) => t.keywords.test(question))?.loading ?? DEFAULT_LOADING;
}
