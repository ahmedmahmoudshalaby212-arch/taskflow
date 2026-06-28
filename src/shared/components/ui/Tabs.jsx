import { memo } from 'react';
import { cn } from '@/shared/utils/helpers';

export const Tabs = memo(({ tabs, activeTab, onChange }) => (
  <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-lg">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md transition-colors',
          activeTab === tab.id
            ? 'bg-white dark:bg-surface-700 shadow-sm font-medium text-surface-900 dark:text-surface-100'
            : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300'
        )}
      >
        {tab.icon}
        {tab.label}
      </button>
    ))}
  </div>
));

Tabs.displayName = 'Tabs';