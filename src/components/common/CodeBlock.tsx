import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from '../../utils/format';
import { highlightLine } from '../../utils/syntaxHighlight';

interface CodeBlockProps {
  code: string;
  language?: string;
  maxHeight?: string;
  showLineNumbers?: boolean;
  onCopySuccess?: () => void;
}

export function CodeBlock({
  code,
  language = 'TypeScript',
  maxHeight,
  showLineNumbers = true,
  onCopySuccess,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      onCopySuccess?.();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#070B14] text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0B1120] px-4 py-2.5">
        <span className="font-mono text-xs text-slate-400">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <div
        className="overflow-x-auto overflow-y-auto p-4 font-mono text-[13px] leading-6"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <pre className="min-w-max">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="flex">
                {showLineNumbers && (
                  <span className="mr-5 inline-block w-7 shrink-0 select-none text-right text-slate-600 tabular-nums">
                    {idx + 1}
                  </span>
                )}
                <span className="flex-1 whitespace-pre">{highlightLine(line, idx)}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
