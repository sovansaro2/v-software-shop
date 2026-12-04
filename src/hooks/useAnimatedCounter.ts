import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates a numeric value with a cubic ease-out curve (550ms)
 * when switching between active applications in the right workspace panel.
 */
export function useAnimatedCounter(targetValue: number): number {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const previousRef = useRef(targetValue);

  useEffect(() => {
    const startVal = previousRef.current;
    const startTime = performance.now();
    let frameId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / 550);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + (targetValue - startVal) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        previousRef.current = targetValue;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frameId);
      previousRef.current = targetValue;
    };
  }, [targetValue]);

  return displayValue;
}
