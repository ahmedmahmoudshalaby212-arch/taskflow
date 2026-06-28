import { cn } from '../../utils/helpers';

export const Spinner = ({ size = 'md', className }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <div className={cn('animate-spin rounded-full border-2 border-surface-200 border-t-primary-600 dark:border-surface-700', sizes[size], className)} />
  );
};

export const PageSkeleton = () => (
  <div className="p-6 space-y-6">
    <div className="h-8 w-48 bg-surface-200 dark:bg-surface-800 rounded-lg animate-pulse" />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-32 bg-surface-200 dark:bg-surface-800 rounded-xl animate-pulse" />
      ))}
    </div>
    <div className="h-64 bg-surface-200 dark:bg-surface-800 rounded-xl animate-pulse" />
  </div>
);
