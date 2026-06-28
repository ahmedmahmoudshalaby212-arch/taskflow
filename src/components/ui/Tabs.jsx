import { cn } from '../../utils/helpers';

export const Tabs = ({ tabs, activeTab, onChange, className }) => (
  <div className={cn('flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-lg', className)}>
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        className={cn(
          'px-4 py-2 text-sm font-medium rounded-md transition-colors',
          activeTab === tab.id
            ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-100 shadow-sm'
            : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-200'
        )}
      >
        {tab.icon && <span className="mr-1.5">{tab.icon}</span>}
        {tab.label}
      </button>
    ))}
  </div>
);
