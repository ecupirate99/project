import { askRivet, isWebhookConfigured, RivetApiError } from './rivetApi';
import { getDemoAnswer } from './demoAnswers';
import type { MessageSource } from '../types';

export interface RivetReply { content: string; source: MessageSource }

export const DEMO_NOTICE =
  'Rivet is in demo mode. Connect your n8n webhook in Settings to get live answers from your business data.';

/**
 * Decides whether to call live n8n or fall back to demo answers.
 * Live answers are never mixed with hardcoded demo text.
 */
export async function getReply(question: string, sessionId: string): Promise<RivetReply> {
  if (!isWebhookConfigured()) {
    // No explicit VITE_N8N_WEBHOOK_URL. Try the server-side /api/ask proxy first,
    // which uses the server-side N8N_WEBHOOK_URL env var (never exposed to the browser).
    try {
      const content = await askRivet({ question, sessionId });
      return { content, source: 'live' };
    } catch {
      // Fall through to demo below.
    }
    const demo = getDemoAnswer(question);
    return demo
      ? { content: `${demo}\n\n(${DEMO_NOTICE})`, source: 'demo' }
      : { content: `${DEMO_NOTICE}\n\nThis question needs live business data, which is only available once n8n is connected.`, source: 'demo' };
  }
  try {
    const content = await askRivet({ question, sessionId });
    return { content, source: 'live' };
  } catch (err) {
    // Live n8n webhook failed (e.g., workflow inactive or returning HTTP 500).
    // Fall back to a demo answer if we have one, so the user still gets a useful response.
    const demo = getDemoAnswer(question);
    if (demo) {
      return {
        content: `${demo}\n\n(Live n8n webhook returned an error; showing demo answer.)`,
        source: 'demo',
      };
    }
    const message = err instanceof RivetApiError ? err.message : 'Something went wrong.';
    return { content: `Rivet could not answer. ${message}`, source: 'error' };
  }
}
