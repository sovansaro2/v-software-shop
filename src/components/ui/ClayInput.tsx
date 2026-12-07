import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface ClayInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function ClayInput({
  label,
  error,
  id,
  className = '',
  ...props
}: ClayInputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-[color:var(--tx)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`glass-input min-h-[44px] w-full px-3.5 py-2 text-sm text-[color:var(--tx)] transition-all duration-150 focus:outline-none ${className}`}
        {...props}
      />
      {error && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface ClayTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function ClayTextarea({
  label,
  error,
  id,
  className = '',
  ...props
}: ClayTextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-[color:var(--tx)]">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={`glass-input w-full px-3.5 py-2.5 text-sm text-[color:var(--tx)] transition-colors duration-150 focus:outline-none ${className}`}
        {...props}
      />
      {error && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
