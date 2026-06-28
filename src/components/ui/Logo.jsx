import React from 'react';

export const Logo = ({ className = '', showText = true, size = 'md' }) => {
  const sizeClasses = {
    sm: { icon: 'w-7 h-7', text: 'text-base' },
    md: { icon: 'w-9 h-9', text: 'text-xl' },
    lg: { icon: 'w-12 h-12', text: 'text-3xl' },
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Premium SVG Icon */}
      <div className={`relative ${currentSize.icon} flex-shrink-0 group`}>
        {/* Glow effect in background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-primary-600 to-violet-500 rounded-xl blur-md opacity-40 group-hover:opacity-75 transition-opacity duration-300" />
        
        {/* Modern geometric shape */}
        <div className="relative w-full h-full bg-gradient-to-tr from-primary-600 via-indigo-600 to-violet-500 rounded-xl flex items-center justify-center shadow-lg border border-white/10 overflow-hidden transform group-hover:scale-105 transition-transform duration-300">
          {/* Subtle inside shine */}
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-white/10 rotate-45 pointer-events-none" />
          
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 text-white filter drop-shadow-sm animate-pulse"
          >
            {/* Elegant Flow Checkmark Path */}
            <path d="M4 12l5 5L20 6" />
            <path d="M13 18l5-5" className="opacity-60" />
          </svg>
        </div>
      </div>

      {/* Brand Text */}
      {showText && (
        <span className={`${currentSize.text} font-black tracking-tight text-surface-900 dark:text-white transition-colors duration-200`}>
          Task
          <span className="bg-gradient-to-r from-primary-600 to-violet-500 bg-clip-text text-transparent">
            Flow
          </span>
        </span>
      )}
    </div>
  );
};
