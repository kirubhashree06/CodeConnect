import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Eye, Code2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CodeBlock } from '../../components/common/CodeBlock';

const LANGUAGES = [
  'TypeScript',
  'JavaScript',
  'Python',
  'Java',
  'Go',
  'SQL',
  'Rust',
  'Bash',
  'CSS',
  'Dockerfile',
  'C#',
];

export function SnippetEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { snippets, categories, addSnippet, updateSnippet } = useAppData();

  const existing = isEditing ? snippets.find((s) => s.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title || '');
  const [language, setLanguage] = useState(existing?.language || 'TypeScript');
  const [category, setCategory] = useState(existing?.category || categories[0]?.name || 'Frontend');
  const [description, setDescription] = useState(existing?.description || '');
  const [explanation, setExplanation] = useState(existing?.explanation || '');
  const [code, setCode] = useState(
    existing?.code ||
      `// Paste or write your reusable snippet here\nexport function example(input: string): string {\n  return input.trim();\n}`
  );
  const [tagsText, setTagsText] = useState(existing?.tags.join(', ') || '');
  const [exampleInput, setExampleInput] = useState(existing?.inputOutputExample?.input || '');
  const [exampleOutput, setExampleOutput] = useState(existing?.inputOutputExample?.output || '');
  const [previewMode, setPreviewMode] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setLanguage(existing.language);
      setCategory(existing.category);
      setDescription(existing.description);
      setExplanation(existing.explanation);
      setCode(existing.code);
      setTagsText(existing.tags.join(', '));
      setExampleInput(existing.inputOutputExample?.input || '');
      setExampleOutput(existing.inputOutputExample?.output || '');
    }
  }, [existing]);

  const handleSave = (status: 'published' | 'draft') => {
    if (!title.trim() || !code.trim() || !description.trim()) {
      setError('Please complete the title, short description, and code body.');
      return;
    }
    setError('');
    const tags = tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      language,
      category,
      description: description.trim(),
      explanation: explanation.trim() || description.trim(),
      code,
      tags,
      status,
      inputOutputExample:
        exampleInput.trim() || exampleOutput.trim()
          ? { input: exampleInput.trim(), output: exampleOutput.trim() }
          : undefined,
    };

    if (existing) {
      updateSnippet(existing.id, payload);
      navigate(`/snippets/${existing.id}`);
    } else {
      const created = addSnippet({
        ...payload,
        authorId: currentUser?.id || 'u-1',
      });
      navigate(`/snippets/${created.id}`);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link
          to={existing ? `/snippets/${existing.id}` : '/snippets'}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{existing ? 'Back to snippet' : 'Back to snippets'}</span>
        </Link>
        <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isEditing ? 'Edit Snippet' : 'Upload Code Snippet'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Document reusable code with context so colleagues can adopt it safely.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-5">
        <div>
          <label htmlFor="snip-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Snippet title
          </label>
          <input
            id="snip-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Abort-safe fetch with exponential backoff retry"
            className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3.5 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="snip-lang" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Programming language
            </label>
            <select
              id="snip-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="snip-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Category
            </label>
            <select
              id="snip-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="snip-code" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Source code
            </label>
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
            >
              {previewMode ? <Code2 className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{previewMode ? 'Edit code' : 'Preview highlighted'}</span>
            </button>
          </div>

          {previewMode ? (
            <CodeBlock code={code} language={language} maxHeight="360px" />
          ) : (
            <textarea
              id="snip-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={12}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-700 bg-[#070B14] p-4 font-mono text-[13px] leading-6 text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          )}
        </div>

        <div>
          <label htmlFor="snip-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Short description
          </label>
          <textarea
            id="snip-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Summarize what problem this snippet solves."
            className="w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="snip-expl" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Technical explanation (optional)
          </label>
          <textarea
            id="snip-expl"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows={3}
            placeholder="Explain design trade-offs, edge cases, or performance notes."
            className="w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] p-3 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="snip-in" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Input example (optional)
            </label>
            <input
              id="snip-in"
              type="text"
              value={exampleInput}
              onChange={(e) => setExampleInput(e.target.value)}
              placeholder='fetchWithRetry("/api/data")'
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 font-mono text-xs text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="snip-out" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Output example (optional)
            </label>
            <input
              id="snip-out"
              type="text"
              value={exampleOutput}
              onChange={(e) => setExampleOutput(e.target.value)}
              placeholder="Resolves on 200 OK after jittered retry"
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3 font-mono text-xs text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="snip-tags" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Tags (comma separated)
          </label>
          <input
            id="snip-tags"
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="fetch, retry, resilience, async"
            className="h-10 w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] px-3.5 text-sm text-slate-900 dark:text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 dark:border-[#182338] pt-5">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            className="rounded-lg border border-slate-200 dark:border-[#21304E] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            Save as draft
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 transition-colors whitespace-nowrap"
          >
            {isEditing ? 'Update & Publish' : 'Publish snippet'}
          </button>
        </div>
      </div>
    </div>
  );
}
