/**
 * Keyword-based helpers for chat UX signals.
 *
 * #3 Loading states: turn the user's question into a short "what Rivet is
 * doing" status line shown while waiting for the n8n reply.
 *
 * #5 Follow-ups: suggest 2-3 related questions after each assistant answer,
 * matched heuristically from the question's keywords.
 */

interface Topic {
  keywords: RegExp;
  loading: string;
  followUps: string[];
}

const TOPICS: Topic[] = [
  {
    keywords: /invoice|billing|payment|paid|outstanding|overdue|balance|receivab|owe|unpaid/i,
    loading: 'Checking invoice and payment records…',
    followUps: ['Which invoices are overdue?', 'Show total outstanding balance', 'Which customers owe the most?'],
  },
  {
    keywords: /order|purchase|sale|shipped|fulfil|fulfill|quote/i,
    loading: 'Looking through recent orders…',
    followUps: ['Show my latest orders', 'Which orders are still pending?', 'Summarize orders by status'],
  },
  {
    keywords: /customer|client|account|contact/i,
    loading: 'Searching customer records…',
    followUps: ['List the top customers', 'Which customers have balances?', 'Show recent customers'],
  },
  {
    keywords: /inventory|stock|warehouse|location|available|on hand|restock|low/i,
    loading: 'Checking stock levels…',
    followUps: ['Show inventory by location', 'Which items are low in stock?', 'Availability for SCX75'],
  },
  {
    keywords: /product|sku|item|price|pricing|catalog/i,
    loading: 'Looking up product details…',
    followUps: ['List active products', 'What is the price of SCX75?', 'Summarize products by category'],
  },
];

const DEFAULT_LOADING = 'Reviewing business records…';

const GENERAL_FOLLOW_UPS = [
  'Show a sales summary',
  'What inventory is running low?',
  'Which invoices are overdue?',
  'List my top customers',
  'Summarize recent orders',
];

/** Short status line describing what Rivet is doing for this question. */
export function getLoadingStatus(question: string): string {
  return TOPICS.find((t) => t.keywords.test(question))?.loading ?? DEFAULT_LOADING;
}

/** 2-3 suggested follow-up questions to show under an assistant answer. */
export function getFollowUps(question: string): string[] {
  const topic = TOPICS.find((t) => t.keywords.test(question));
  const asked = question.toLowerCase();

  const pool = [...(topic?.followUps ?? []), ...GENERAL_FOLLOW_UPS];
  const unique = pool.filter((s, i) => pool.indexOf(s) === i && !asked.includes(s.toLowerCase()));

  return unique.slice(0, 3);
}
