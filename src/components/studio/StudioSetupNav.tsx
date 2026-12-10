import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cpu,
  DollarSign,
  FileArchive,
  History,
  Images,
  Sliders,
} from 'lucide-react';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { StudioPanel } from './StudioGlass';
import {
  STUDIO_SECTION_ORDER,
  type StudioReadiness,
  type StudioSectionId,
} from './studioTypes';

const SECTION_ICONS: Record<StudioSectionId, typeof Sliders> = {
  general: Sliders,
  pricing: DollarSign,
  installer: FileArchive,
  gallery: Images,
  requirements: Cpu,
  changelog: History,
  review: CheckCircle2,
};

interface StudioSetupNavProps {
  activeSection: StudioSectionId;
  onSelectSection: (section: StudioSectionId) => void;
  readiness: StudioReadiness;
}

/**
 * Left Floating Glass Setup Navigation (Desktop) with 7 spatial steps,
 * animated champagne active lighting, completed/validation states,
 * and real dynamically calculated completion indicator.
 */
export function StudioSetupNav({
  activeSection,
  onSelectSection,
  readiness,
}: StudioSetupNavProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <aside aria-label={t.studio.navTitle} className="hidden lg:block">
      <StudioPanel className="sticky top-16 p-3.5">
        {/* Compact Completion Header */}
        <div className="mb-3 border-b border-[color:var(--line)] pb-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[color:var(--mut)]">
              {t.studio.completionLabel}
            </span>
            <span className="text-xs font-bold tabular-nums text-[color:var(--tx)]">
              {readiness.completionPercent}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[color:var(--accent)] to-[color:var(--ink)] dark:from-[#9275BE] dark:to-[color:var(--accent)]"
              initial={false}
              animate={{ width: `${readiness.completionPercent}%` }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>

        {/* 7 Compact Spatial Setup Sections */}
        <nav className="space-y-1">
          {STUDIO_SECTION_ORDER.map((sectionId, index) => {
            const Icon = SECTION_ICONS[sectionId];
            const active = activeSection === sectionId;
            const status = readiness.sections[sectionId];
            const sectionCopy = t.studio.sections[sectionId];

            return (
              <button
                key={sectionId}
                type="button"
                onClick={() => onSelectSection(sectionId)}
                aria-current={active ? 'step' : undefined}
                className={`group relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors active:scale-[0.99] cursor-pointer ${
                  active
                    ? 'text-[color:var(--tx)]'
                    : 'text-[color:var(--mut)] hover:bg-black/[0.03] hover:text-[color:var(--tx)] dark:hover:bg-white/[0.04]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="studio-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                    className="absolute inset-0 -z-10 overflow-hidden rounded-xl border border-[color:var(--accent)]/45 bg-white/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/28 dark:bg-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-r-full bg-[color:var(--bronze)] dark:bg-[color:var(--accent)]"
                    />
                  </motion.span>
                )}

                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    active
                      ? 'bg-[color:var(--ink)] text-[color:var(--ivory)] dark:bg-[color:var(--accent)]'
                      : 'bg-[color:var(--surface-soft)] text-[color:var(--mut)] group-hover:text-[color:var(--tx)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>

                <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold leading-tight">
                  <span className="mr-1 tabular-nums opacity-55">
                    {index + 1}.
                  </span>
                  {sectionCopy.title}
                </span>

                {/* Minimal Status Indicator */}
                <span className="shrink-0">
                  {status.hasError ? (
                    <AlertCircle
                      className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400"
                      aria-hidden="true"
                    />
                  ) : status.completed ? (
                    <Check
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="block h-1.5 w-1.5 rounded-full bg-[color:var(--line)]" />
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </StudioPanel>
    </aside>
  );
}

/**
 * Compact horizontal frosted step switcher for Tablet & Mobile viewports.
 */
export function StudioCompactStepStrip({
  activeSection,
  onSelectSection,
  readiness,
}: StudioSetupNavProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <div className="mb-4 lg:hidden">
      <StudioPanel className="p-1.5">
        <div className="glass-scroll flex items-center gap-1 overflow-x-auto">
          {STUDIO_SECTION_ORDER.map((sectionId, idx) => {
            const active = activeSection === sectionId;
            const status = readiness.sections[sectionId];
            const sectionCopy = t.studio.sections[sectionId];

            return (
              <button
                key={sectionId}
                type="button"
                onClick={() => onSelectSection(sectionId)}
                aria-current={active ? 'step' : undefined}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border border-[color:var(--accent)]/45 bg-white/95 text-[color:var(--tx)] shadow-xs dark:border-[color:var(--accent)]/35 dark:bg-white/[0.14] dark:text-[color:var(--accent)]'
                    : 'text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
                }`}
              >
                <span className="tabular-nums opacity-65">{idx + 1}.</span>
                <span>{sectionCopy.title}</span>
                {status.hasError ? (
                  <AlertCircle className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                ) : status.completed ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </StudioPanel>
    </div>
  );
}
