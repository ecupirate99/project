import { useState } from 'react';
import { Copy, Check, Sparkles, User, AlertTriangle } from 'lucide-react';
import type { ChatMessage as Msg } from '../types';

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** Highlights dollar amounts for readability; leaves all other text as-is. */
function renderWithMoney(text: string) {
  const parts = text.split(/(\$[\d,]+(?:\.\d{2})?)/g);
  return parts.map((part, i) =>
    /^\$[\d,]+(\.\d{2})?$/.test(part) ? (
      <strong key={i} className="font-semibold text-navy tabular-nums">{part}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function ChatMessage({ message }: { message: Msg }) {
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
        <div className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap shadow-sm ${
          isUser ? 'rounded-tr-sm bg-navy text-white' : isError ? 'rounded-tl-sm border border-red-200 bg-red-50 text-red-900' : 'rounded-tl-sm border border-slate-200 bg-white text-slate-ink'
        }`}>
          {isUser ? message.content : renderWithMoney(message.content)}
        </div>
        <div className="mt-1 flex items-center gap-2 px-1 text-xs text-slate-500">
          <span>{isUser ? 'You' : 'Rivet'} · {formatTime(message.timestamp)}</span>
          {!isUser && message.source === 'demo' && <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">Demo answer</span>}
          {!isUser && message.source === 'live' && <span className="rounded bg-teal/10 px-1.5 py-0.5 font-semibold text-teal">Live n8n</span>}
          {!isUser && !isError && (
            <button onClick={copy} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-100 hover:text-navy">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
