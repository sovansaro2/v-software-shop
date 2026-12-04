import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ClayCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  hoverable?: boolean;
  compact?: boolean;
  className?: string;
}

export function ClayCard({
  children,
  hoverable = false,
  compact = false,
  className = '',
  ...props
}: ClayCardProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={hoverable && !prefersReduced ? { y: -4, scale: 1.01 } : undefined}
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 26,
      }}
      className={`${compact ? 'glass-card-sm' : 'glass-card'} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
