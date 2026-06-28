import { memo } from 'react';
import { cn } from '@/shared/utils/helpers';

// ─── Base Skeleton ─────────────────────────────────────────────────────────
export const Skeleton = memo(({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-lg bg-surface-200 dark:bg-surface-700',
      className
    )}
  />
));

Skeleton.displayName = 'Skeleton';

// ─── Card Skeleton ─────────────────────────────────────────────────────────
export const CardSkeleton = memo(({ className }) => (
  <div className={cn('bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5', className)}>
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-2">
        <Skeleton className="w-4 h-4 rounded" />
        <Skeleton className="h-5 w-32" />
      </div>
      <Skeleton className="w-6 h-6 rounded" />
    </div>
    <Skeleton className="h-4 w-full mb-2" />
    <Skeleton className="h-4 w-3/4 mb-4" />
    <Skeleton className="h-2 w-full rounded-full mb-2" />
    <div className="flex justify-between">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-10" />
    </div>
  </div>
));

CardSkeleton.displayName = 'CardSkeleton';

// ─── Table Row Skeleton ────────────────────────────────────────────────────
export const TableRowSkeleton = memo(({ columns = 4 }) => (
  <div className="flex items-center gap-4 py-3 px-4 border-b border-surface-100 dark:border-surface-800">
    {Array.from({ length: columns }).map((_, i) => (
      <Skeleton key={i} className={cn('h-4', i === 0 ? 'flex-1' : 'w-20')} />
    ))}
  </div>
));

TableRowSkeleton.displayName = 'TableRowSkeleton';

// ─── Stats Grid Skeleton ───────────────────────────────────────────────────
export const StatsGridSkeleton = memo(({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
        <div className="flex items-center justify-between mb-3">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <Skeleton className="w-12 h-4" />
        </div>
        <Skeleton className="h-8 w-16 mb-1" />
        <Skeleton className="h-4 w-24" />
      </div>
    ))}
  </div>
));

StatsGridSkeleton.displayName = 'StatsGridSkeleton';

// ─── List Skeleton ─────────────────────────────────────────────────────────
export const ListSkeleton = memo(({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 p-3">
        <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-3 w-16" />
      </div>
    ))}
  </div>
));

ListSkeleton.displayName = 'ListSkeleton';

// ─── Kanban Board Skeleton ─────────────────────────────────────────────────
export const KanbanSkeleton = memo(() => (
  <div className="flex gap-4 overflow-x-auto pb-4">
    {Array.from({ length: 4 }).map((_, colIdx) => (
      <div key={colIdx} className="flex flex-col min-w-[280px] max-w-[320px] flex-1">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <Skeleton className="w-2.5 h-2.5 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-6 rounded-full" />
          </div>
          <Skeleton className="w-6 h-6 rounded" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, cardIdx) => (
            <div key={cardIdx} className="bg-white dark:bg-surface-800 rounded-lg border border-surface-200 dark:border-surface-700 p-3">
              <div className="flex items-center gap-2 mb-2">
                <Skeleton className="w-2 h-2 rounded-full" />
                <Skeleton className="h-4 flex-1" />
              </div>
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-2/3 mb-2" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-14 rounded-full" />
                <Skeleton className="h-5 w-12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
));

KanbanSkeleton.displayName = 'KanbanSkeleton';

// ─── Calendar Day Skeleton ─────────────────────────────────────────────────
export const CalendarSkeleton = memo(() => (
  <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-4">
    <div className="grid grid-cols-7 mb-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-8 mx-auto" />
      ))}
    </div>
    <div className="grid grid-cols-7 gap-1">
      {Array.from({ length: 35 }).map((_, i) => (
        <div key={i} className="min-h-[100px] p-2 border border-surface-200 dark:border-surface-700 rounded-lg">
          <Skeleton className="h-5 w-5 mb-2" />
          <Skeleton className="h-3 w-full mb-1" />
          <Skeleton className="h-3 w-3/4 mb-1" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  </div>
));

CalendarSkeleton.displayName = 'CalendarSkeleton';

// ─── Chart Skeleton ────────────────────────────────────────────────────────
export const ChartSkeleton = memo(({ height = 260 }) => (
  <div className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5">
    <Skeleton className="h-5 w-40 mb-1" />
    <Skeleton className="h-3 w-60 mb-4" />
    <div
      className="flex items-end gap-2 px-4"
      style={{ height }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <Skeleton
          key={i}
          className="flex-1 rounded-t"
          style={{ height: `${30 + Math.random() * 70}%` }}
        />
      ))}
    </div>
  </div>
));

ChartSkeleton.displayName = 'ChartSkeleton';