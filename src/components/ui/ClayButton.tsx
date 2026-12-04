import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

type ClayButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost';
type ClayButtonSize = 'sm' | 'md' | 'lg';

interface ClayButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: ClayButtonVariant;
  size?: ClayButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const variantClasses: Record<ClayButtonVariant, string> = {
  primary: 'glass-btn-primary font-semibold',
  secondary: 'glass-btn-secondary font-semibold',
  soft: 'glass-btn-soft font-semibold',
  ghost:
    'bg-transparent text-[color:var(--tx)] hover:bg-[color:var(--surface-soft)] rounded-[14px] font-medium',
};

const sizeClasses: Record<ClayButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-1.5 text-xs sm:text-sm',
  md: 'min-h-[42px] px-5 py-2 text-sm',
  lg: 'min-h-[48px] px-6 py-2.5 text-sm sm:text-base',
};

export function ClayButton({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  type = 'button',
  ...props
}: ClayButtonProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={!disabled && !prefersReduced ? { scale: 0.96 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
