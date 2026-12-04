import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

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
    'bg-transparent text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] rounded-[14px]',
  primary: 'glass-btn-primary !rounded-[14px]',
  soft: 'glass-btn-soft !rounded-[14px]',
  active:
    'bg-white/85 text-[color:var(--tx)] border border-[color:var(--line)] rounded-[14px] shadow-xs',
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
      whileTap={!prefersReduced ? { scale: 0.94 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer transition-colors duration-150 ${variantMap[variant]} ${className}`}
      {...props}
    >
      {children}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <motion.span
          key={badgeCount}
          initial={prefersReduced ? false : { scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 450, damping: 18 }}
          className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#3B82F6] px-1 text-[10px] font-bold text-white tabular-nums shadow-sm"
          aria-hidden="true"
        >
          {badgeCount}
        </motion.span>
      )}
    </motion.button>
  );
}
