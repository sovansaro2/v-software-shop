import type { ReactNode } from 'react';
import type { ProductPlatform, ProductStatus } from '../../types/product';
import { useSpotlight } from '../../hooks/useSpotlight';

interface StudioPanelProps {
  children: ReactNode;
  className?: string;
  elevated?: boolean;
}

/**
 * Reusable spatial frosted-glass container honoring V Software's Arctic Light
 * and Midnight Cosmic Dark tokens with masked 1px gradient edge and pointer spotlight.
 */
export function StudioPanel({
  children,
  className = '',
  elevated = false,
}: StudioPanelProps) {
  const spotlight = useSpotlight();

  return (
    <div
      {...spotlight}
      className={`glass-surface rounded-[24px] ${
        elevated ? 'studio-glass-elevated' : 'studio-glass'
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface StudioSectionHeadingProps {
  stepNumber: number;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}

export function StudioSectionHeading({
  stepNumber,
  title,
  subtitle,
  rightSlot,
}: StudioSectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--line)] pb-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-lg border border-[color:var(--accent)]/30 bg-white/80 px-1.5 text-[11px] font-bold tabular-nums text-[color:var(--bronze)] shadow-2xs dark:border-[color:var(--accent)]/25 dark:bg-white/[0.08] dark:text-[color:var(--accent)]">
            {String(stepNumber).padStart(2, '0')}
          </span>
          <h2 className="text-base font-bold tracking-[-0.01em] text-[color:var(--tx)] sm:text-lg">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-[color:var(--mut)]">{subtitle}</p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

interface StudioStatusLabelProps {
  status: ProductStatus;
  label: string;
}

export function StudioStatusLabel({ status, label }: StudioStatusLabelProps) {
  const dotColor =
    status === 'available'
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : status === 'coming-soon'
        ? 'bg-[color:var(--bronze)]'
        : 'bg-[color:var(--mut)]/60';

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-2.5 py-1 text-xs font-semibold text-[color:var(--tx)]">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`}
      />
      <span>{label}</span>
    </span>
  );
}

/**
 * Crisp monochrome vector icons for operating systems (no emojis).
 */
export function PlatformVectorIcon({
  platform,
  className = 'h-4 w-4',
}: {
  platform: ProductPlatform;
  className?: string;
}) {
  if (platform === 'Windows') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M3 5.45 10.94 4.3v7.32H3V5.45Zm0 13.1 7.94 1.15v-7.24H3v6.09Zm8.85 1.28L21 21v-8.54h-9.15v7.37Zm0-15.66v7.45H21V3l-9.15 1.17Z" />
      </svg>
    );
  }

  if (platform === 'macOS' || platform === 'iOS') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M16.37 12.65c-.02-2.16 1.77-3.2 1.85-3.25-1.01-1.48-2.58-1.68-3.13-1.7-1.32-.14-2.6.79-3.28.79-.69 0-1.73-.77-2.85-.75-1.46.02-2.82.86-3.57 2.18-1.54 2.66-.39 6.59 1.08 8.74.73 1.05 1.59 2.23 2.72 2.19 1.1-.04 1.52-.7 2.85-.7 1.32 0 1.7.7 2.85.68 1.18-.02 1.93-1.06 2.64-2.12.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.34-.9-2.36-3.59Zm-2.16-6.37c.6-.74 1.01-1.75.9-2.78-.87.04-1.95.59-2.57 1.32-.55.64-1.04 1.68-.91 2.68.98.08 1.97-.49 2.58-1.22Z" />
      </svg>
    );
  }

  if (platform === 'Android') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M17.6 9.48 19.44 6.3a.45.45 0 0 0-.16-.62.45.45 0 0 0-.62.16l-1.88 3.24A11.43 11.43 0 0 0 12 8c-1.74 0-3.37.4-4.78 1.08L5.34 5.84a.45.45 0 0 0-.62-.16.45.45 0 0 0-.16.62L6.4 9.48C3.89 10.87 2.2 13.41 2 16.4h20c-.2-2.99-1.89-5.53-4.4-6.92ZM8.5 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm7 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
      </svg>
    );
  }

  if (platform === 'Web') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18" />
      </svg>
    );
  }

  // Linux (Terminal / Kernel emblem)
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="m7 9 3 3-3 3" />
      <path d="M13 15h4" />
    </svg>
  );
}
