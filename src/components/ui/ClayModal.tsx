import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { ClayIconButton } from './ClayIconButton';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MOTION_TRANSITION } from '../../lib/motion';

interface ClayModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function ClayModal({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}: ClayModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    containerRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1A1815]/28 backdrop-blur-[5px] dark:bg-black/62"
          />

          <motion.div
            ref={containerRef}
            tabIndex={-1}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.985, y: 4 }}
            transition={prefersReduced ? { duration: 0.01 } : MOTION_TRANSITION.modal}
            className={`glass-panel glass-scroll relative z-10 w-full ${maxWidthClass} max-h-[85vh] overflow-y-auto p-6 focus:outline-none`}
          >
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-[color:var(--line)] pb-3.5">
              <h2 className="text-base font-bold text-[color:var(--tx)]">{title}</h2>
              <ClayIconButton label="Close dialog" onClick={onClose}>
                <X className="h-4 w-4" />
              </ClayIconButton>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
