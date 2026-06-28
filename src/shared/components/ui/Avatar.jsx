import { memo } from 'react';
import { cn, getInitials } from '@/shared/utils/helpers';

export const Avatar = memo(({ name, src, size = 'md', className }) => {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' };

  if (src) {
    return <img src={src} alt={name} className={cn('rounded-full object-cover', sizes[size], className)} />;
  }

  const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-green-500', 'bg-orange-500', 'bg-teal-500'];
  const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;

  return (
    <div className={cn('rounded-full flex items-center justify-center text-white font-medium', colors[colorIdx], sizes[size], className)}>
      {getInitials(name)}
    </div>
  );
});

Avatar.displayName = 'Avatar';