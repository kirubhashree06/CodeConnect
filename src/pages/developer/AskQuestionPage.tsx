import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { FormField, TextInput, TextArea, SelectField, FormError } from '../../components/common/FormField';

const TECH_OPTIONS = [
  'TypeScript',
  'JavaScript',
  'Python',
  'Java',
  'Go',
  'SQL',
  'CSS',
  'Kubernetes',
  'Rust',
  'Bash',
];

export function AskQuestionPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { addQuestion } = useAppData();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [technology, setTechnology] = useState('TypeScript');
  const [errorMessage, setErrorMessage] = useState('');
  const [codeExample, setCodeExample] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('Please enter both a clear title and problem description.');
      return;
    }
    setFormError('');
    const tags = tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const created = addQuestion({
      title: title.trim(),
      description: description.trim(),
      technology,
      errorMessage: errorMessage.trim() || undefined,
      codeExample: codeExample.trim() || undefined,
      codeLanguage: technology,
      authorId: currentUser?.id || 'u-1',
      tags: tags.length ? tags : [technology.toLowerCase()],
    });

    navigate(`/questions/${created.id}`);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link
          to="/questions"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Q&amp;A</span>
        </Link>
        <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Ask a Technical Question
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Include exact errors and minimal reproduction code so colleagues can respond quickly.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-[#182338] bg-white dark:bg-[#0C1322] p-6 space-y-5"
      >
        <FormField id="q-title" label="Question title" required>
          <TextInput
            id="q-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., How to prevent stale closures in React 19 polling intervals?"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="q-tech" label="Technology">
            <SelectField
              id="q-tech"
              value={technology}
              onChange={(e) => setTechnology(e.target.value)}
            >
              {TECH_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </SelectField>
          </FormField>

          <FormField id="q-tags" label="Tags (comma separated)" helperText="Add up to 5 relevant tags">
            <TextInput
              id="q-tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="react, hooks, async"
            />
          </FormField>
        </div>

        <FormField id="q-desc" label="Detailed description" required>
          <TextArea
            id="q-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Describe expected behavior, what you tried, and relevant environment details."
          />
        </FormField>

        <FormField id="q-err" label="Error message (optional)">
          <TextInput
            id="q-err"
            type="text"
            value={errorMessage}
            onChange={(e) => setErrorMessage(e.target.value)}
            placeholder="Paste stack trace headline or error output"
            className="font-mono text-xs"
          />
        </FormField>

        <div>
          <label htmlFor="q-code" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Code attachment (optional)
          </label>
          <textarea
            id="q-code"
            value={codeExample}
            onChange={(e) => setCodeExample(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder="// Paste minimal reproducible code"
            className="w-full rounded-xl border border-slate-700 bg-[#070B14] p-3.5 font-mono text-xs leading-6 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <FormError message={formError} />

        <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-[#182338] pt-5">
          <Link
            to="/questions"
            className="rounded-lg border border-slate-200 dark:border-[#21304E] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
          >
            Publish question
          </button>
        </div>
      </form>
    </div>
  );
}
