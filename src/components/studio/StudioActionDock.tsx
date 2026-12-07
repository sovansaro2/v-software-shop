import { ArrowLeft, ArrowRight, Loader2, Save, Send } from 'lucide-react';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { STUDIO_SECTION_ORDER, type StudioSectionId } from './studioTypes';

interface StudioActionDockProps {
  activeSection: StudioSectionId;
  isDirty: boolean;
  isEditMode: boolean;
  savingDraft: boolean;
  publishing: boolean;
  busyUploads: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onCancel: () => void;
  onSaveDraft: () => void;
  onRequestPublish: () => void;
}

/**
 * Floating Glass Bottom Action Dock keeping navigation, save state,
 * and draft/publish controls accessible without covering form content.
 */
export function StudioActionDock({
  activeSection,
  isDirty,
  isEditMode,
  savingDraft,
  publishing,
  busyUploads,
  onPrevious,
  onNext,
  onCancel,
  onSaveDraft,
  onRequestPublish,
}: StudioActionDockProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  const stepIndex = STUDIO_SECTION_ORDER.indexOf(activeSection);
  const totalSteps = STUDIO_SECTION_ORDER.length;
  const isFirst = stepIndex <= 0;
  const isLast = stepIndex >= totalSteps - 1;
  const busy = savingDraft || publishing || busyUploads;

  const statusText = busyUploads
    ? t.studio.uploadingStatus
    : savingDraft
      ? t.studio.savingDraft
      : publishing
        ? t.studio.publishing
        : isDirty
          ? t.studio.unsavedChanges
          : isEditMode
            ? t.studio.allChangesSaved
            : t.studio.newDraftStatus;

  return (
    <div className="sticky bottom-3 z-20 mt-5">
      <div className="studio-glass-elevated flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 sm:px-5">
        {/* Left: Compact Live Save State & Step Progress */}
        <div className="flex items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-[color:var(--tx)]">
            {busyUploads ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-[color:var(--bronze)]"
                aria-hidden="true"
              />
            ) : (
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isDirty ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            )}
            <span className="max-w-[140px] truncate text-[12px] sm:max-w-none">
              {statusText}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-[color:var(--line)] sm:block"
          />
          <span className="hidden text-[11px] font-semibold tabular-nums text-[color:var(--mut)] sm:inline">
            {stepIndex + 1} / {totalSteps}
          </span>
        </div>

        {/* Right: Quiet Secondary Controls + Single Strong Primary CTA */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={savingDraft || publishing}
            className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-[color:var(--mut)] transition hover:bg-black/[0.04] hover:text-[color:var(--tx)] active:scale-[0.985] disabled:opacity-40 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            {t.studio.cancel}
          </button>

          <button
            type="button"
            onClick={onPrevious}
            disabled={isFirst}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-[color:var(--mut)] transition hover:bg-black/[0.04] hover:text-[color:var(--tx)] active:scale-[0.985] disabled:opacity-30 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.studio.previous}</span>
          </button>

          <span
            aria-hidden="true"
            className="mx-0.5 hidden h-4 w-px bg-[color:var(--line)] sm:block"
          />

          <button
            type="button"
            onClick={onSaveDraft}
            disabled={busy}
            className="studio-btn-quiet hidden min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-medium disabled:opacity-45 sm:inline-flex cursor-pointer"
          >
            {savingDraft ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            )}
            <span>{t.studio.saveDraft}</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={onNext}
              className="studio-btn-champagne inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold cursor-pointer"
            >
              <span>{t.studio.next}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequestPublish}
              disabled={busy}
              className="studio-btn-champagne inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {publishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isEditMode ? t.studio.updatePublished : t.studio.publishApp}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
