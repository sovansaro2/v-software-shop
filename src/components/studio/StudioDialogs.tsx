import { Loader2, Save, Send } from 'lucide-react';
import { ClayModal } from '../ui/ClayModal';
import { ClayButton } from '../ui/ClayButton';
import { ProductAppIcon } from '../products/ProductAppIcon';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import {
  isUploadedAssetUrl,
  type SoftwareFormInput,
} from '../../lib/softwareValidation';
import { formatPlatforms } from '../../utils/format';

interface UnsavedChangesDialogProps {
  open: boolean;
  savingDraft: boolean;
  onStay: () => void;
  onSaveDraftAndLeave: () => void;
  onDiscardAndLeave: () => void;
}

export function UnsavedChangesDialog({
  open,
  savingDraft,
  onStay,
  onSaveDraftAndLeave,
  onDiscardAndLeave,
}: UnsavedChangesDialogProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <ClayModal
      open={open}
      onClose={onStay}
      title={t.studio.dialogs.unsavedTitle}
      maxWidthClass="max-w-md"
    >
      <p className="text-sm leading-relaxed text-[color:var(--mut)]">
        {t.studio.dialogs.unsavedBody}
      </p>

      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <ClayButton
          type="button"
          variant="ghost"
          size="sm"
          disabled={savingDraft}
          onClick={onDiscardAndLeave}
          className="text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
        >
          {t.studio.dialogs.discardAndLeaveBtn}
        </ClayButton>

        <ClayButton
          type="button"
          variant="secondary"
          size="sm"
          disabled={savingDraft}
          onClick={onStay}
        >
          {t.studio.dialogs.stayBtn}
        </ClayButton>

        <ClayButton
          type="button"
          size="sm"
          disabled={savingDraft}
          onClick={onSaveDraftAndLeave}
        >
          {savingDraft ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{t.studio.dialogs.saveDraftAndLeaveBtn}</span>
        </ClayButton>
      </div>
    </ClayModal>
  );
}

interface PublishConfirmDialogProps {
  open: boolean;
  isEditMode: boolean;
  publishing: boolean;
  form: SoftwareFormInput;
  parsedPrice: number;
  statusLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function PublishConfirmDialog({
  open,
  isEditMode,
  publishing,
  form,
  parsedPrice,
  statusLabel,
  onClose,
  onConfirm,
}: PublishConfirmDialogProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <ClayModal
      open={open}
      onClose={publishing ? () => {} : onClose}
      title={t.studio.dialogs.publishTitle}
      maxWidthClass="max-w-md"
    >
      <p className="text-sm leading-relaxed text-[color:var(--mut)]">
        {t.studio.dialogs.publishBody}
      </p>

      <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-3.5">
        {isUploadedAssetUrl(form.icon) ? (
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[22%] border border-black/[0.08] dark:border-white/[0.12]">
            <img
              src={form.icon}
              alt=""
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <ProductAppIcon iconId={form.icon} size="sm" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[color:var(--tx)]">
            {form.name.trim() || t.manage.previewUntitled}
          </p>
          <p className="mt-0.5 truncate text-xs text-[color:var(--mut)] tabular-nums">
            v{form.version.trim() || '1.0.0'} ·{' '}
            {formatPlatforms(form.platforms)} ·{' '}
            {parsedPrice <= 0 ? t.panel.free : `$${parsedPrice}`}
          </p>
        </div>
      </div>

      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-[color:var(--line)] pb-2">
          <dt className="text-[color:var(--mut)]">
            {t.studio.review.publishStatusTitle}
          </dt>
          <dd className="font-semibold text-[color:var(--tx)]">{statusLabel}</dd>
        </div>
        <div className="flex items-center justify-between border-b border-[color:var(--line)] pb-2">
          <dt className="text-[color:var(--mut)]">
            {t.studio.review.packageUploadLabel}
          </dt>
          <dd className="font-semibold tabular-nums text-[color:var(--tx)]">
            {form.packageUrl
              ? form.fileSize || t.manage.fileAttached
              : t.manage.noFileAttached}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[color:var(--mut)]">
            {t.studio.review.galleryUploadLabel}
          </dt>
          <dd className="font-semibold tabular-nums text-[color:var(--tx)]">
            {form.screenshots.length} / 5
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex justify-end gap-2.5">
        <ClayButton
          type="button"
          variant="secondary"
          size="sm"
          disabled={publishing}
          onClick={onClose}
        >
          {t.manage.cancel}
        </ClayButton>
        <button
          type="button"
          disabled={publishing}
          onClick={onConfirm}
          className="studio-btn-champagne inline-flex min-h-[36px] items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          {publishing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {publishing
              ? t.studio.publishing
              : isEditMode
                ? t.studio.dialogs.confirmUpdateBtn
                : t.studio.dialogs.confirmPublishBtn}
          </span>
        </button>
      </div>
    </ClayModal>
  );
}
