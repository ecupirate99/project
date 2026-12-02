import { useEffect, useRef, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import type { ChatMessage as Msg } from '../types';
import ChatMessage from './ChatMessage';
import SuggestedQuestions from './SuggestedQuestions';

interface Props {
  messages: Msg[];
  loading: boolean;
  statusText?: string | null;
  onClear: () => void;
  onPick: (q: string) => void;
}

export default function ChatWindow({ messages, loading, statusText, onClear, onPick }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, statusText]);

  // Elapsed-seconds ticker while waiting for an answer.
  useEffect(() => {
    if (!loading) {
      setElapsed(0);
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-navy">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-white/10">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{messages.length} message{messages.length === 1 ? '' : 's'} this session</p>
        {messages.length > 0 && (
          <button onClick={onClear} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-red-600 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-red-400">
            <Trash2 className="h-4 w-4" /> Clear chat
          </button>
        )}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.length === 0 && (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/10 text-teal">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-semibold text-navy dark:text-white">How can Rivet help today?</h2>
            <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
              Ask in everyday language about customers, orders, invoices, inventory, or products.
            </p>
            <div className="mt-6 w-full max-w-xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Suggested questions</p>
              <SuggestedQuestions onSelect={onPick} />
            </div>
          </div>
        )}
        {messages.map((m) => <ChatMessage key={m.id} message={m} onPick={onPick} />)}
        {loading && (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-white/10 dark:bg-navy" aria-live="polite">
              <span className="sr-only">Rivet is thinking</span>
              <span className="flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-steel" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </span>
              <span className="text-sm text-slate-600 dark:text-slate-300">{statusText ?? 'Thinking…'}</span>
              {elapsed > 3 && <span className="text-xs text-slate-400 dark:text-slate-500">{elapsed}s</span>}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
