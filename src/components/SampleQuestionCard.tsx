import { ArrowRight } from 'lucide-react';
import type { SampleQuestion } from '../types';

interface Props { question: SampleQuestion; onSelect: (q: string) => void; onFavorite?: () => void; favorited?: boolean }

export default function SampleQuestionCard({ question, onSelect }: Props) {
  return (
    <button
      onClick={() => onSelect(question.text)}
      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left text-sm font-medium text-slate-ink shadow-sm transition hover:border-steel hover:shadow min-h-[48px] dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-steel dark:hover:bg-white/10"
    >
      <span>{question.text}</span>
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-teal" />
    </button>
  );
}
