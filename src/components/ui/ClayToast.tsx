import { AnimatePresence, motion } from 'motion/react';
import { useToastStore } from '../../store/toastStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function ClayToastContainer() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);
  const prefersReduced = useReducedMotion();
  const latest = toasts[toasts.length - 1];

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 top-14 z-50 flex justify-center px-4"
    >
      <AnimatePresence mode="wait">
        {latest && (
          <motion.button
            key={latest.id}
            type="button"
            onClick={() => dismissToast(latest.id)}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -12, scale: 0.96 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -8 }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 380, damping: 30 }
            }
            className="studio-glass-elevated pointer-events-auto rounded-full px-4 py-2 text-sm font-medium text-[color:var(--tx)]"
          >
            {latest.message}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
