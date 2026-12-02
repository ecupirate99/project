import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';

interface Props {
  content: string;
  isError?: boolean;
}

export default function MarkdownMessage({ content, isError }: Props) {
  return (
    <div className={`text-[15px] leading-relaxed ${
      isError ? 'text-red-900' : 'text-slate-ink'
    }`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          h1: ({ children }) => <h1 className="mb-2 mt-3 text-lg font-semibold text-navy first:mt-0">{children}</h1>,
          h2: ({ children }) => <h2 className="mb-2 mt-3 text-lg font-semibold text-navy first:mt-0">{children}</h2>,
          h3: ({ children }) => <h3 className="mb-2 mt-3 text-base font-semibold text-navy first:mt-0">{children}</h3>,
          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-2 list-disc pl-5 last:mb-0">{children}</ul>,
          ol: ({ children }) => <ol className="mb-2 list-decimal pl-5 last:mb-0">{children}</ol>,
          li: ({ children }) => <li className="mb-1 last:mb-0">{children}</li>,
          strong: ({ children }) => {
            const text = typeof children === 'string' ? children : Array.isArray(children) ? children.join('') : '';
            if (/^\$[\d,]+(\.\d{2})?$/.test(text)) {
              return <strong className="font-semibold text-navy tabular-nums">{text}</strong>;
            }
            return <strong>{children}</strong>;
          },
          code: ({ children }) => <code className="rounded bg-slate-100 px-1 py-0.5 text-sm text-navy">{children}</code>,
          a: ({ children, href }) => <a href={href} className="text-steel underline hover:text-teal">{children}</a>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}