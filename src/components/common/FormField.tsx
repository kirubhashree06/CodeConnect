import React from 'react';
import { AlertCircle } from 'lucide-react';

const baseControlClasses =
  'w-full rounded-lg border border-slate-200 dark:border-[#1E2B45] bg-slate-50 dark:bg-[#080D18] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 transition-colors focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#0B1120] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 disabled:opacity-60 disabled:cursor-not-allowed';

const errorControlClasses =
  'border-rose-400 dark:border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20';

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  helperText,
  error,
  children,
}: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
      >
        {label}
        {required && <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : (
        helperText && (
          <p id={`${id}-helper`} className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {helperText}
          </p>
        )
      )}
    </div>
  );
}

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ hasError = false, className = '', ...rest }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`h-10 px-3.5 ${baseControlClasses} ${hasError ? errorControlClasses : ''} ${className}`}
      {...rest}
    />
  )
);
TextInput.displayName = 'TextInput';

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ hasError = false, className = '', ...rest }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`p-3.5 ${baseControlClasses} ${hasError ? errorControlClasses : ''} ${className}`}
      {...rest}
    />
  )
);
TextArea.displayName = 'TextArea';

export interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ hasError = false, className = '', children, ...rest }, ref) => (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`h-10 px-3 ${baseControlClasses} ${hasError ? errorControlClasses : ''} ${className}`}
      {...rest}
    >
      {children}
    </select>
  )
);
SelectField.displayName = 'SelectField';

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-400"
    >
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
