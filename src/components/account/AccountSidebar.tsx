import { motion } from 'motion/react';
import {
  Lock,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { StudioPanel } from '../studio/StudioGlass';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MOTION_TRANSITION } from '../../lib/motion';

export type AccountSectionId =
  | 'personal'
  | 'preferences'
  | 'security'
  | 'privacy';

interface AccountSidebarProps {
  activeSection: AccountSectionId;
  dirtySections: Record<AccountSectionId, boolean>;
  onSelectSection: (section: AccountSectionId) => void;
  onRequestSignOut: () => void;
}

const SECTION_ITEMS: {
  id: AccountSectionId;
  icon: typeof User;
}[] = [
  { id: 'personal', icon: User },
  { id: 'preferences', icon: SlidersHorizontal },
  { id: 'security', icon: ShieldCheck },
  { id: 'privacy', icon: Lock },
];

export function AccountSidebar({
  activeSection,
  dirtySections,
  onSelectSection,
  onRequestSignOut,
}: AccountSidebarProps) {
  const lang = useLanguageStore((state) => state.lang);
  const ps = getTranslations(lang).personalSpace;
  const prefersReduced = useReducedMotion();

  return (
    <StudioPanel className="sticky top-16 p-3.5">
      <nav aria-label={ps.navLabel} className="space-y-1.5">
        {SECTION_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeSection === id;
          const isDirty = dirtySections[id];
          const label = ps.sections[id].nav;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'font-semibold text-[color:var(--tx)]'
                  : 'font-medium text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="account-sidebar-active"
                  transition={prefersReduced ? { duration: 0 } : MOTION_TRANSITION.navIndicator}
                  className="absolute inset-0 overflow-hidden rounded-xl border border-[color:var(--bronze)]/45 bg-[color:var(--surface)] shadow-xs dark:border-[color:var(--bronze)]/45 dark:bg-white/[0.1]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[color:var(--bronze)]"
                  />
                </motion.span>
              )}

              <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive ? 'text-[color:var(--bronze)]' : 'opacity-70'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </span>

              {isDirty && (
                <span
                  title={ps.dock.unsavedChanges}
                  className="relative z-10 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--bronze)]"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-3.5 border-t border-[color:var(--line)] pt-3">
        <button
          type="button"
          onClick={onRequestSignOut}
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs font-medium text-[color:var(--mut)] transition hover:bg-rose-500/8 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{ps.signOutBtn}</span>
        </button>
      </div>
    </StudioPanel>
  );
}

/**
 * Horizontal frosted glass section bar for tablet & mobile viewports.
 */
export function AccountMobileNav({
  activeSection,
  dirtySections,
  onSelectSection,
}: Omit<AccountSidebarProps, 'onRequestSignOut'>) {
  const lang = useLanguageStore((state) => state.lang);
  const ps = getTranslations(lang).personalSpace;

  return (
    <StudioPanel className="overflow-x-auto p-1.5 lg:hidden">
      <div
        role="tablist"
        aria-label={ps.navLabel}
        className="flex min-w-max items-center gap-1"
      >
        {SECTION_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeSection === id;
          const isDirty = dirtySections[id];
          const label = ps.sections[id].nav;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectSection(id)}
              className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                isActive
                  ? 'border border-[color:var(--bronze)]/50 bg-white/90 font-semibold text-[color:var(--tx)] shadow-xs dark:bg-white/[0.12]'
                  : 'font-medium text-[color:var(--mut)] hover:text-[color:var(--tx)]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isActive ? 'text-[color:var(--bronze)]' : 'opacity-70'
                }`}
                aria-hidden="true"
              />
              <span>{label}</span>
              {isDirty && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--bronze)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </StudioPanel>
  );
}
