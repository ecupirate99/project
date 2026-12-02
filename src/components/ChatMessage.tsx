import { useState } from 'react';
import { Copy, Check, Sparkles, User, AlertTriangle, CornerDownRight } from 'lucide-react';
import type { ChatMessage as Msg } from '../types';
import MarkdownMessage from './MarkdownMessage';

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

interface Props {
  message: Msg;
  onPick?: (q: string) => void;
}

export default function ChatMessage({ message, onPick }: Props) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isError = message.source === 'error';

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
        isUser ? 'bg-steel text-white' : isError ? 'bg-red-100 text-red-600' : 'bg-teal text-white'
      }`}>
        {isUser ? <User className="h-4 w-4" /> : isError ? <AlertTriangle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </div>
      <div className={`flex max-w-[85%] flex-col sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm ${
          isUser ? 'rounded-tr-sm bg-navy text-white' : isError ? 'rounded-tl-sm border border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200' : 'rounded-tl-sm border border-slate-200 bg-white text-slate-ink dark:border-steel/40 dark:bg-[#1B3A5F] dark:text-white'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <MarkdownMessage content={message.content} isError={isError} />
          )}
        </div>
        <div className="mt-1 flex items-center gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span>{isUser ? 'You' : 'Rivet'} · {formatTime(message.timestamp)}</span>
          {!isUser && message.source === 'demo' && <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">Demo answer</span>}
          {!isUser && message.source === 'live' && <span className="rounded bg-teal/10 px-1.5 py-0.5 font-semibold text-teal dark:bg-teal/20">Live n8n</span>}
          {!isUser && !isError && (
            <button onClick={copy} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-100 hover:text-navy dark:hover:bg-white/10 dark:hover:text-white">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
        {!isUser && message.suggestions && message.suggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="sr-only">Suggested follow-up questions</span>
            {message.suggestions.map((s) => (
              <button
                key={s}
                onClick={() => onPick?.(s)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:border-steel hover:text-navy dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-steel dark:hover:text-white"
              >
                <CornerDownRight className="h-3 w-3 text-steel" />
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}