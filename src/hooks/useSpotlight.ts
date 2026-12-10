import { useCallback, type PointerEvent } from 'react';

/**
 * Tracks mouse pointer coordinates relative to the hovered glass surface
 * and writes `--mx` / `--my` directly to CSS custom properties with zero React re-renders.
 */
export function useSpotlight() {
  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }, []);

  return { onPointerMove };
}
