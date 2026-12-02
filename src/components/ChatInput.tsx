import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
  prefill?: { text: string; nonce: number } | null;
}

export default function ChatInput({ onSend, disabled, prefill }: Props) {
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (prefill) {
      setValue(prefill.text);
      ref.current?.focus();
    }
  }, [prefill]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const submit = () => {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 shadow-sm focus-within:border-steel focus-within:ring-2 focus-within:ring-steel/20 dark:border-white/15 dark:bg-navy dark:focus-within:ring-steel/40">
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        rows={1}
        placeholder="Ask about customers, orders, invoices, or inventory…"
        aria-label="Message Rivet"
        className="max-h-40 min-h-[44px] flex-1 resize-none overflow-y-auto bg-transparent px-2 py-2.5 text-base text-slate-ink placeholder:text-slate-400 focus:outline-none dark:text-white"
      />
      <button
        onClick={submit}
        disabled={disabled || !value.trim()}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal text-white shadow-sm transition hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Send message"
      >
        <Send className="h-5 w-5" />
      </button>
    </div>
  );
}