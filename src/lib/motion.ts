/**
 * Centralized Motion Hierarchy for V Software:
 * - management: Subtle, grounded motion for Management, Application Studio, Personal Space, and forms.
 * - product:    Moderate product-focused motion for Software cards, Store catalog, and Inspector.
 * - modal:      Clean, non-bouncy dialog/drawer entrance and exit.
 */

export const MOTION_EASE = {
  standard: [0.2, 0.8, 0.2, 1] as const,
  outExpo: [0.16, 1, 0.3, 1] as const,
};

export const MOTION_DURATION = {
  fast: 0.14,
  base: 0.18,
  moderate: 0.24,
  slow: 0.38,
} as const;

export const MOTION_TRANSITION = {
  press: {
    duration: MOTION_DURATION.fast,
    ease: MOTION_EASE.standard,
  },
  management: {
    duration: MOTION_DURATION.base,
    ease: MOTION_EASE.standard,
  },
  product: {
    duration: MOTION_DURATION.moderate,
    ease: MOTION_EASE.outExpo,
  },
  modal: {
    duration: 0.2,
    ease: MOTION_EASE.outExpo,
  },
  navIndicator: {
    type: 'spring' as const,
    stiffness: 440,
    damping: 36,
  },
};

export const GROUNDED_HOVER = {
  card: { y: -2 },
  subtle: { y: -1 },
} as const;

export const GROUNDED_TAP = {
  button: { scale: 0.985 },
  icon: { scale: 0.96 },
} as const;
