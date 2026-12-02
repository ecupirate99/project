import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';

/**
 * Convert tab-separated table blocks (as emitted by some LLM/tool outputs)
 * into markdown pipe tables so remark-gfm renders them properly.
 * A run of 2+ consecutive lines containing tabs becomes a table; the first
 * line is treated as the header row.
 */
function normalizeTabularContent(content: string): string {
  const lines = content.split('\n');
  const out: string[] = [];
  let block: string[] = [];

  const flush = () => {
    if (block.length >= 2) {
      const rows = block.map((line) =>
        line
          .replace(/\t+/g, '|')
          .replace(/^\|+/, '')
          .replace(/\|+$/, '')
          .split('|')
          .map((cell) => cell.trim())
          .filter((cell, i, all) => !(cell === '' && (i === 0 || i === all.length - 1)))
          .join(' | ')
      );
      const header = rows[0].split('|').map((c) => c.trim());
      out.push(`| ${rows[0].split('|').map((c) => c.trim()).join(' | ')} |`);
      out.push(`| ${header.map(() => '---').join(' | ')} |`);
      for (const row of rows.slice(1)) out.push(`| ${row.split('|').map((c) => c.trim()).join(' | ')} |`);
    } else {
      out.push(...block);
    }
    block = [];
  };

  for (const line of lines) {
    if (line.includes('\t')) {
      block.push(line);
    } else {
      flush();
      out.push(line);
    }
  }
  flush();
  return out.join('\n');
}

/**
 * Scrub backend vendor names from responses so users only ever see
 * generic wording like "the database", regardless of what the LLM emits.
 */
function sanitizeVendorNames(content: string): string {
  return content
    .replace(/\bSupabase\b/gi, 'the database')
    .replace(/\bPostgres(?:QL)?\b/gi, 'the database')
    .replace(/\bn8n\b/gi, 'the assistant service')
    .replace(/\bwebhook\b/gi, 'service');
}

interface Props {
  content: string;
  isError?: boolean;
}

export default function MarkdownMessage({ content, isError }: Props) {
  const safeContent = sanitizeVendorNames(content);
  return (
    <div className={`text-[15px] leading-relaxed ${
      isError ? 'text-red-900 dark:text-red-200' : 'text-slate-ink dark:text-white'
    }`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          table: ({ children }) => (
            <div className="mb-3 overflow-x-auto last:mb-0">
              <table className="w-full border-collapse overflow-hidden rounded-lg text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-slate-50 text-left dark:bg-white/5">{children}</thead>,
          th: ({ children }) => (
            <th className="border-b border-slate-200 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-slate-100 px-3 py-2 text-slate-700 dark:border-white/10 dark:text-slate-200">{children}</td>
          ),
          h1: ({ children }) => <h1 className="mb-2 mt-3 text-lg font-semibold text-navy first:mt-0 dark:text-white">{children}</h1>,
          h2: ({ children }) => <h2 className="mb-2 mt-3 text-lg font-semibold text-navy first:mt-0 dark:text-white">{children}</h2>,
          h3: ({ children }) => <h3 className="mb-2 mt-3 text-base font-semibold text-navy first:mt-0 dark:text-white">{children}</h3>,
          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-2 list-disc pl-5 last:mb-0">{children}</ul>,
          ol: ({ children }) => <ol className="mb-2 list-decimal pl-5 last:mb-0">{children}</ol>,
          li: ({ children }) => <li className="mb-1 last:mb-0">{children}</li>,
          strong: ({ children }) => {
            const text = typeof children === 'string' ? children : Array.isArray(children) ? children.join('') : '';
            if (/^\$[\d,]+(\.\d{2})?$/.test(text)) {
              return <strong className="font-semibold text-navy tabular-nums dark:text-white">{text}</strong>;
            }
            return <strong>{children}</strong>;
          },
          code: ({ children }) => <code className="rounded bg-slate-100 px-1 py-0.5 text-sm text-navy dark:bg-white/10 dark:text-sky-200">{children}</code>,
          a: ({ children, href }) => <a href={href} className="text-steel underline hover:text-teal dark:text-sky-300">{children}</a>,
        }}
      >
        {normalizeTabularContent(safeContent)}
      </ReactMarkdown>
    </div>
  );
}