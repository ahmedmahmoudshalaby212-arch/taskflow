import { memo } from 'react';
import { cn } from '@/shared/utils/helpers';

export const Spinner = memo(({ size = 'md', className }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-surface-300 border-t-primary-600 dark:border-surface-600 dark:border-t-primary-400',
        sizes[size],
        className
      )}
    />
  );
});

Spinner.displayName = 'Spinner';

export const PageSkeleton = memo(() => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <Spinner size="lg" />
  </div>
));

PageSkeleton.displayName = 'PageSkeleton';