import {
  AlertCircle,
  Check,
  CheckCircle2,
  CircleDot,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

export type AccountSaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

interface AccountActionDockProps {
  saveState: AccountSaveState;
  hasChanges: boolean;
  avatarUploading: boolean;
  hasValidationErrors: boolean;
  onCancelChanges: () => void;
  onSaveChanges: () => void;
}

export function AccountActionDock({
  saveState,
  hasChanges,
  avatarUploading,
  hasValidationErrors,
  onCancelChanges,
  onSaveChanges,
}: AccountActionDockProps) {
  const lang = useLanguageStore((state) => state.lang);
  const ps = getTranslations(lang).personalSpace;

  const isSaving = saveState === 'saving';
  const disableSave =
    !hasChanges || isSaving || avatarUploading || hasValidationErrors;

  const renderStatus = () => {
    if (avatarUploading) {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[color:var(--bronze)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>{ps.dock.avatarUploading}</span>
        </span>
      );
    }

    if (saveState === 'saving') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[color:var(--bronze)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>{ps.dock.saving}</span>
        </span>
      );
    }

    if (saveState === 'error') {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{ps.dock.saveFailed}</span>
        </span>
      );
    }

    if (saveState === 'saved' && !hasChanges) {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{ps.dock.savedSuccess}</span>
        </span>
      );
    }

    if (hasChanges) {
      return (
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[color:var(--bronze)]">
          <CircleDot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{ps.dock.unsavedChanges}</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-2 text-xs font-medium text-[color:var(--mut)]">
        <Check className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
        <span>{ps.dock.allSaved}</span>
      </span>
    );
  };

  return (
    <div className="sticky bottom-3 z-20 mt-6">
      <div className="studio-glass-elevated flex flex-wrap items-center justify-between gap-3 rounded-[20px] px-4 py-3 sm:px-5">
        <div role="status" aria-live="polite" className="min-w-0">
          {renderStatus()}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasChanges && (
            <button
              type="button"
              disabled={isSaving || avatarUploading}
              onClick={onCancelChanges}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-3.5 py-2 text-xs font-semibold text-[color:var(--mut)] transition hover:bg-[color:var(--surface)] hover:text-[color:var(--tx)] disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{ps.dock.cancelChanges}</span>
            </button>
          )}

          <button
            type="button"
            disabled={disableSave}
            onClick={onSaveChanges}
            className="studio-btn-champagne inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSaving && (
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
            )}
            <span>{isSaving ? ps.dock.saving : ps.dock.saveChanges}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
