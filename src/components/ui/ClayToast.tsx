import { useToastStore } from '../../store/toastStore';

export function ClayToastContainer() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);
  const latest = toasts[toasts.length - 1];

  if (!latest) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 top-14 z-50"
    >
      <button
        key={latest.id}
        type="button"
        onClick={() => dismissToast(latest.id)}
        className="toast-pill studio-glass-elevated pointer-events-auto fixed left-1/2 top-14 z-50 rounded-full px-4 py-2 text-sm font-medium text-[color:var(--tx)]"
      >
        {latest.message}
      </button>
    </div>
  );
}
