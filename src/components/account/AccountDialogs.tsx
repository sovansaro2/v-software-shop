import { AlertTriangle, Loader2, LogOut } from 'lucide-react';
import { ClayModal } from '../ui/ClayModal';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

interface AccountUnsavedDialogProps {
  open: boolean;
  saving: boolean;
  onStay: () => void;
  onSaveAndContinue: () => void;
  onDiscardAndContinue: () => void;
}

export function AccountUnsavedDialog({
  open,
  saving,
  onStay,
  onSaveAndContinue,
  onDiscardAndContinue,
}: AccountUnsavedDialogProps) {
  const lang = useLanguageStore((state) => state.lang);
  const ps = getTranslations(lang).personalSpace;

  return (
    <ClayModal
      open={open}
      onClose={saving ? () => {} : onStay}
      title={ps.dialogs.unsavedTitle}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[color:var(--bronze)]/35 bg-[color:var(--bronze)]/10 text-[color:var(--bronze)]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="text-sm leading-relaxed text-[color:var(--mut)]">
            {ps.dialogs.unsavedBody}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[color:var(--line)] pt-4">
          <button
            type="button"
            disabled={saving}
            onClick={onStay}
            className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-50 cursor-pointer"
          >
            {ps.dialogs.stayBtn}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onDiscardAndContinue}
            className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl border border-rose-500/30 bg-rose-500/8 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/14 dark:text-rose-300 disabled:opacity-50 cursor-pointer"
          >
            {ps.dialogs.discardAndContinueBtn}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onSaveAndContinue}
            className="studio-btn-champagne inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {saving && (
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
            )}
            <span>{ps.dialogs.saveAndContinueBtn}</span>
          </button>
        </div>
      </div>
    </ClayModal>
  );
}

interface SignOutConfirmDialogProps {
  open: boolean;
  signingOut: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SignOutConfirmDialog({
  open,
  signingOut,
  onCancel,
  onConfirm,
}: SignOutConfirmDialogProps) {
  const lang = useLanguageStore((state) => state.lang);
  const ps = getTranslations(lang).personalSpace;

  return (
    <ClayModal
      open={open}
      onClose={signingOut ? () => {} : onCancel}
      title={ps.dialogs.signOutTitle}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--tx)]">
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="text-sm leading-relaxed text-[color:var(--mut)]">
            {ps.dialogs.signOutBody}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[color:var(--line)] pt-4">
          <button
            type="button"
            disabled={signingOut}
            onClick={onCancel}
            className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-4 py-2 text-xs font-semibold text-[color:var(--tx)] transition hover:bg-[color:var(--surface)] disabled:opacity-50 cursor-pointer"
          >
            {ps.dialogs.cancelBtn}
          </button>

          <button
            type="button"
            disabled={signingOut}
            onClick={onConfirm}
            className="inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl border border-rose-500/35 bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
          >
            {signingOut && (
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
            )}
            <span>{ps.dialogs.signOutConfirmBtn}</span>
          </button>
        </div>
      </div>
    </ClayModal>
  );
}
