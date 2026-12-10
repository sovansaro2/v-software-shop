import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { GROUNDED_TAP, MOTION_TRANSITION } from '../../lib/motion';

type ClayIconButtonVariant = 'default' | 'primary' | 'soft' | 'active';

interface ClayIconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  label: string;
  variant?: ClayIconButtonVariant;
  badgeCount?: number;
  className?: string;
}

const variantMap: Record<ClayIconButtonVariant, string> = {
  default:
    'bg-transparent text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] rounded-[var(--radius-md)]',
  primary: 'glass-btn-primary !rounded-[var(--radius-md)]',
  soft: 'glass-btn-soft !rounded-[var(--radius-md)]',
  active:
    'bg-[color:var(--surface)] text-[color:var(--tx)] border border-[color:var(--line)] rounded-[var(--radius-md)] shadow-xs',
};

export function ClayIconButton({
  children,
  label,
  variant = 'default',
  badgeCount,
  className = '',
  type = 'button',
  ...props
}: ClayIconButtonProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type={type}
      aria-label={label}
      title={label}
      whileTap={!prefersReduced ? GROUNDED_TAP.icon : undefined}
      transition={MOTION_TRANSITION.press}
      className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer transition-colors duration-150 ${variantMap[variant]} ${className}`}
      {...props}
    >
      {children}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <motion.span
          key={badgeCount}
          initial={prefersReduced ? false : { scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={MOTION_TRANSITION.press}
          className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[color:var(--ink)] px-1 text-[10px] font-bold text-[color:var(--ivory)] tabular-nums dark:bg-[color:var(--accent)]"
          aria-hidden="true"
        >
          {badgeCount}
        </motion.span>
      )}
    </motion.button>
  );
}
