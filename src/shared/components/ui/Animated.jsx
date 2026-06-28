import { memo, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/shared/utils/helpers';

// ─── Page transition wrapper ───────────────────────────────────────────────
const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

export const PageTransition = memo(({ children, className }) => (
  <motion.div
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.25, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
));

PageTransition.displayName = 'PageTransition';

// ─── Staggered list container ──────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

export const StaggerContainer = memo(({ children, className }) => (
  <motion.div
    variants={containerVariants}
    initial="hidden"
    animate="visible"
    className={className}
  >
    {children}
  </motion.div>
));

StaggerContainer.displayName = 'StaggerContainer';

// ─── Staggered item ────────────────────────────────────────────────────────
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export const StaggerItem = memo(({ children, className }) => (
  <motion.div variants={itemVariants} className={className}>
    {children}
  </motion.div>
));

StaggerItem.displayName = 'StaggerItem';

// ─── Fade in on scroll ─────────────────────────────────────────────────────
export const FadeIn = memo(({ children, className, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-50px' }}
    transition={{ duration: 0.4, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
));

FadeIn.displayName = 'FadeIn';

// ─── Scale in (for modals, cards) ──────────────────────────────────────────
export const ScaleIn = memo(({ children, className }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.2, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
));

ScaleIn.displayName = 'ScaleIn';

// ─── Slide in from left (for sidebar items) ────────────────────────────────
export const SlideIn = memo(({ children, className, direction = 'left' }) => {
  const x = direction === 'left' ? -20 : direction === 'right' ? 20 : 0;
  return (
    <motion.div
      initial={{ opacity: 0, x }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
});

SlideIn.displayName = 'SlideIn';

// ─── Hover scale (for interactive cards) ───────────────────────────────────
export const HoverScale = memo(({ children, className, scale = 1.02 }) => (
  <motion.div
    whileHover={{ scale }}
    whileTap={{ scale: 0.98 }}
    transition={{ duration: 0.15 }}
    className={className}
  >
    {children}
  </motion.div>
));

HoverScale.displayName = 'HoverScale';

// ─── Counter animation for numbers ─────────────────────────────────────────
export const AnimatedNumber = memo(({ value, className }) => (
  <motion.span
    key={value}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className={className}
  >
    {value}
  </motion.span>
));

AnimatedNumber.displayName = 'AnimatedNumber';