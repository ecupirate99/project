export default function DemoBadge({ text = 'Demo data' }: { text?: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
      {text}
    </span>
  );
}
