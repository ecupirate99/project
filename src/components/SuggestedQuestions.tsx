import { sampleQuestions } from '../data/sampleQuestions';

interface Props { onSelect: (q: string) => void }

const picks = ['b1', 'o1', 'i2', 'v1'];

export default function SuggestedQuestions({ onSelect }: Props) {
  const items = sampleQuestions.filter((q) => picks.includes(q.id));
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((q) => (
        <button
          key={q.id}
          onClick={() => onSelect(q.text)}
          className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-steel hover:border-steel hover:bg-steel/5 min-h-[40px]"
        >
          {q.text}
        </button>
      ))}
    </div>
  );
}
