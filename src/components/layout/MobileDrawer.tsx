import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Globe,
  Monitor,
  Smartphone,
  LifeBuoy,
  Info,
  User,
  X,
} from 'lucide-react';
import { StoreLogo } from './StoreLogo';
import { ClayIconButton } from '../ui/ClayIconButton';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const location = useLocation();
  const lang = useLanguageStore((state) => state.lang);
  const toggleLang = useLanguageStore((state) => state.toggleLang);
  const t = getTranslations(lang);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const menuItems = [
    { label: t.nav.desktop, to: '/', icon: Monitor },
    { label: t.nav.mobile, to: '/mobile', icon: Smartphone },
    { label: t.nav.support, to: '/support', icon: LifeBuoy },
    { label: t.nav.about, to: '/about', icon: Info },
    { label: t.nav.account, to: '/login', icon: User },
  ];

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
    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  const isRouteActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('?')) {
      return `${location.pathname}${location.search}` === to;
    }
    return location.pathname === to && !location.search;
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2C2418]/28 backdrop-blur-[4px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="glass-panel fixed bottom-3 right-3 top-3 z-10 flex w-[280px] max-w-[85vw] flex-col p-5"
          >
            <div className="flex items-center justify-between border-b border-[color:var(--line)] pb-4">
              <Link to="/" onClick={onClose}>
                <StoreLogo size="sm" />
              </Link>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[color:var(--surface-soft)] text-[color:var(--tx)] transition-colors hover:bg-black/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav
              className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto"
              aria-label="Primary mobile"
            >
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={`flex min-h-[46px] items-center justify-between rounded-[14px] px-3.5 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'border border-[color:var(--line)] bg-white/85 text-[color:var(--tx)] shadow-xs'
                        : 'text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={toggleLang}
                className="mt-2 flex min-h-[46px] items-center justify-between rounded-[14px] border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-3.5 py-2 text-sm font-semibold text-[color:var(--tx)] transition-colors hover:bg-white/75"
              >
                <span className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />
                  <span>{lang === 'km' ? 'ភាសាខ្មែរ' : 'English'}</span>
                </span>
                <span className="text-xs text-[color:var(--mut)]">
                  {lang === 'km' ? '→ EN' : '→ ខ្មែរ'}
                </span>
              </button>
            </nav>

            <div className="mt-4 border-t border-[color:var(--line)] pt-3 text-center text-xs text-[color:var(--mut)]">
              V Software · Liquid Glass Store
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function MobileMenuTrigger({ onOpen }: { onOpen: () => void }) {
  return (
    <ClayIconButton
      label="Open menu"
      onClick={onOpen}
      variant="default"
      className="!h-9 !w-9"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <line x1="4" y1="7" x2="20" y2="7" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="8" y1="17" x2="20" y2="17" />
      </svg>
    </ClayIconButton>
  );
}
