import { useEffect } from 'react';
import {
  animate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useReducedMotion } from './useReducedMotion';

const CUBIC_OUT: [number, number, number, number] = [0.215, 0.61, 0.355, 1];

/**
 * Smoothly animates a numeric value with a cubic ease-out curve (550ms)
 * via MotionValue without causing React component re-renders per frame.
 */
export function useAnimatedCounter(targetValue: number): MotionValue<number> {
  const prefersReduced = useReducedMotion();
  const motionValue = useMotionValue(targetValue);
  const rounded = useTransform(motionValue, (value) => Math.round(value));

  useEffect(() => {
    if (prefersReduced) {
      motionValue.set(targetValue);
      return;
    }

    const controls = animate(motionValue, targetValue, {
      duration: 0.55,
      ease: CUBIC_OUT,
    });

    return () => {
      controls.stop();
    };
  }, [targetValue, prefersReduced, motionValue]);

  return rounded;
}
