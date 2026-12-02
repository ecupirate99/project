import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ChatWindow from '../components/ChatWindow';
import ChatInput from '../components/ChatInput';
import type { ChatMessage as Msg } from '../types';
import { getReply } from '../services/chatService';
import { newSessionId } from '../services/rivetApi';
import { getLoadingStatus, getFollowUps } from '../services/suggestions';

export default function AskRivet() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [prefill, setPrefill] = useState<{ text: string; nonce: number } | null>(null);
  const [sessionId] = useState(newSessionId);
  const [recent, setRecent] = useState<string[]>([]);
  const location = useLocation();

  // Sample questions arrive via router state and are pre-filled into the input.
  useEffect(() => {
    const incoming = (location.state as { prefill?: string } | null)?.prefill;
    if (incoming) setPrefill({ text: incoming, nonce: Date.now() });
  }, [location.state]);

  const recentQuestions = useMemo(() => recent.slice(0, 5), [recent]);

  const send = async (text: string) => {
    const userMsg: Msg = { id: crypto.randomUUID(), role: 'user', content: text, timestamp: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setRecent((r) => [text, ...r.filter((x) => x !== text)]);
    setLoading(true);
    setStatusText(getLoadingStatus(text));
    const reply = await getReply(text, sessionId);
    setMessages((m) => [...m, {
      id: crypto.randomUUID(),
      role: 'rivet',
      content: reply.content,
      source: reply.source,
      timestamp: Date.now(),
      suggestions: reply.source === 'error' ? undefined : getFollowUps(text),
    }]);
    setLoading(false);
    setStatusText(null);
  };

  const pick = (text: string) => setPrefill({ text, nonce: Date.now() });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="flex min-h-[70vh] flex-col gap-4">
        <div className="flex-1">
          <ChatWindow messages={messages} loading={loading} statusText={statusText} onClear={() => setMessages([])} onPick={pick} />
        </div>
        <ChatInput onSend={send} disabled={loading} prefill={prefill} />
      </div>
      <aside className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-navy">
          <h3 className="mb-3 text-sm font-semibold text-navy dark:text-white">Recent questions</h3>
          {recentQuestions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Your questions from this session will appear here.</p>
          ) : (
            <ul className="space-y-2">
              {recentQuestions.map((q) => (
                <li key={q}>
                  <button onClick={() => pick(q)} className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 min-h-[40px] dark:text-slate-200 dark:hover:bg-white/10">{q}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
          Rivet uses connected business data to answer questions. Verify important financial or operational decisions against your source records.
        </div>
      </aside>
    </div>
  );
}
