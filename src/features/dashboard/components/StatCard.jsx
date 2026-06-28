import { memo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { cn } from '@/shared/utils/helpers';

export const StatCard = memo(({ icon: Icon, label, value, color, trend }) => (
  <motion.div
    whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
    transition={{ duration: 0.2 }}
    className="bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 p-5"
  >
    <div className="flex items-center justify-between">
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color)}>
        <Icon size={20} className="text-white" />
      </div>
      {trend !== undefined && (
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            'text-xs font-medium flex items-center gap-0.5',
            trend >= 0 ? 'text-green-600' : 'text-red-600'
          )}
        >
          <TrendingUp size={12} className={trend < 0 ? 'rotate-180' : ''} />
          {Math.abs(trend)}%
        </motion.span>
      )}
    </div>
    <motion.p
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-3 text-2xl font-bold text-surface-900 dark:text-white"
    >
      {value}
    </motion.p>
    <p className="text-sm text-surface-500">{label}</p>
  </motion.div>
));

StatCard.displayName = 'StatCard';