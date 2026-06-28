import { forwardRef, memo } from 'react';
import { cn } from '@/shared/utils/helpers';

export const Input = memo(
  forwardRef(({ label, error, className, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-surface-900 placeholder:text-surface-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
            : 'border-surface-200 dark:border-surface-700',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  ))
);

Input.displayName = 'Input';

export const Textarea = memo(
  forwardRef(({ label, error, className, rows = 3, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-surface-900 placeholder:text-surface-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500 resize-none',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
            : 'border-surface-200 dark:border-surface-700',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  ))
);

Textarea.displayName = 'Textarea';