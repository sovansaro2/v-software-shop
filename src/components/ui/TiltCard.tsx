import { type PointerEventHandler, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  type HTMLMotionProps,
} from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSpotlight } from '../../hooks/useSpotlight';

interface TiltCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

const TILT_SPRING = { stiffness: 220, damping: 22 };

/**
 * Interactive 3D glass card with spring-driven mouse tilt (±6°, perspective 900)
 * and integrated pointer spotlight (`--mx`/`--my`). Automatically disables tilt
 * for touch/pen input and `prefers-reduced-motion`.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltCardProps) {
  const prefersReduced = useReducedMotion();
  const spotlight = useSpotlight();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);

  const handlePointerMove: PointerEventHandler<HTMLDivElement> = (event) => {
    spotlight.onPointerMove(event);

    if (event.pointerType === 'mouse' && !prefersReduced) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
        rawRotateY.set((px - 0.5) * (maxTilt * 2));
        rawRotateX.set((0.5 - py) * (maxTilt * 2));
      }
    }

    onPointerMove?.(event);
  };

  const handlePointerLeave: PointerEventHandler<HTMLDivElement> = (event) => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    onPointerLeave?.(event);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        ...style,
        transformPerspective: 900,
        rotateX: prefersReduced ? 0 : rotateX,
        rotateY: prefersReduced ? 0 : rotateY,
      }}
      className={`glass-surface ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
