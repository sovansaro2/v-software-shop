import type { ReactNode } from 'react';

type ClayBadgeTone = 'green' | 'cream' | 'amber';

interface ClayBadgeProps {
  children: ReactNode;
  tone?: ClayBadgeTone;
  className?: string;
}

const toneClasses: Record<ClayBadgeTone, string> = {
  green:
    'bg-emerald-500/12 text-emerald-800 border border-emerald-600/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/30',
  cream:
    'bg-white/75 text-[color:var(--tx)] border border-[color:var(--line)] dark:bg-white/[0.08]',
  amber:
    'bg-amber-500/14 text-amber-800 border border-amber-600/25 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/30',
};

export function ClayBadge({
  children,
  tone = 'green',
  className = '',
}: ClayBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 backdrop-blur-md ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
