import { useState } from 'react';
import { Check, Copy, Download, WrapText } from 'lucide-react';
import { copyTextToClipboard } from '../../utils/format';
import { highlightLine } from '../../utils/syntaxHighlight';

const LANGUAGE_EXTENSIONS: Record<string, string> = {
  typescript: 'ts',
  ts: 'ts',
  tsx: 'tsx',
  javascript: 'js',
  js: 'js',
  jsx: 'jsx',
  python: 'py',
  py: 'py',
  java: 'java',
  go: 'go',
  golang: 'go',
  sql: 'sql',
  rust: 'rs',
  bash: 'sh',
  shell: 'sh',
  sh: 'sh',
  css: 'css',
  html: 'html',
  json: 'json',
  yaml: 'yaml',
  yml: 'yml',
  kubernetes: 'yaml',
  markdown: 'md',
  md: 'md',
  'c#': 'cs',
  csharp: 'cs',
  cpp: 'cpp',
  c: 'c',
};

function getDownloadFilename(language: string): string {
  const normalized = language.trim().toLowerCase();
  if (normalized === 'dockerfile' || normalized === 'docker') {
    return 'Dockerfile';
  }
  const ext = LANGUAGE_EXTENSIONS[normalized] || 'txt';
  return `snippet.${ext}`;
}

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
  const [wrapLines, setWrapLines] = useState(false);
  const lines = code.split('\n');
  const lineCountLabel = `${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      onCopySuccess?.();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const filename = getDownloadFilename(language);
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#070B14] text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0B1120] px-4 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono text-xs text-slate-400">{language}</span>
          <span className="text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
            {lineCountLabel}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setWrapLines((prev) => !prev)}
            aria-pressed={wrapLines}
            title={wrapLines ? 'Disable line wrapping' : 'Enable line wrapping'}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0 ${
              wrapLines
                ? 'bg-violet-500/20 text-violet-300'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <WrapText className="h-3.5 w-3.5" />
            <span>{wrapLines ? 'Wrap on' : 'Wrap'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            title={`Download as ${getDownloadFilename(language)}`}
            aria-label={`Download code as ${getDownloadFilename(language)}`}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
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
      </div>
      <div
        className="overflow-x-auto overflow-y-auto p-4 font-mono text-[13px] leading-6"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <pre className={wrapLines ? 'whitespace-pre-wrap break-words' : 'min-w-max'}>
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="flex">
                {showLineNumbers && (
                  <span className="mr-5 inline-block w-7 shrink-0 select-none text-right text-slate-600 tabular-nums">
                    {idx + 1}
                  </span>
                )}
                <span
                  className={`flex-1 ${wrapLines ? 'whitespace-pre-wrap break-words min-w-0' : 'whitespace-pre'}`}
                >
                  {highlightLine(line, idx)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
