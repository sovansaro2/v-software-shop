import type { PointerEventHandler, ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSpotlight } from '../../hooks/useSpotlight';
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
  onPointerMove,
  ...props
}: ClayCardProps) {
  const prefersReduced = useReducedMotion();
  const spotlight = useSpotlight();

  const handlePointerMove: PointerEventHandler<HTMLDivElement> = (event) => {
    spotlight.onPointerMove(event);
    onPointerMove?.(event);
  };

  return (
    <motion.div
      whileHover={hoverable && !prefersReduced ? GROUNDED_HOVER.card : undefined}
      transition={MOTION_TRANSITION.product}
      onPointerMove={handlePointerMove}
      className={`glass-surface ${compact ? 'glass-card-sm' : 'glass-card'} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
