import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { GROUNDED_HOVER, MOTION_TRANSITION } from '../../lib/motion';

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
      whileHover={hoverable && !prefersReduced ? GROUNDED_HOVER.card : undefined}
      transition={MOTION_TRANSITION.product}
      className={`${compact ? 'glass-card-sm' : 'glass-card'} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
