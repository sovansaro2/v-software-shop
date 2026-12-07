import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileArchive,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import type { AssetUploadState } from './studioTypes';

interface StudioInstallerUploadProps {
  packageUrl: string;
  packageFileName: string;
  fileSize: string;
  uploadState: AssetUploadState;
  onSelectFile: (file: File) => void;
  onRemovePackage: () => void;
  onRetryUpload: () => void;
}

function getFileExtensionBadge(fileName: string, fallbackUrl: string): string {
  const source = fileName || fallbackUrl;
  const match = source.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  return match ? `.${match[1].toUpperCase()}` : 'FILE';
}

export function StudioInstallerUpload({
  packageUrl,
  packageFileName,
  fileSize,
  uploadState,
  onSelectFile,
  onRemovePackage,
  onRetryUpload,
}: StudioInstallerUploadProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const isUploading = uploadState.status === 'uploading';
  const hasUploaded = Boolean(packageUrl) && !isUploading;
  const displayName =
    packageFileName ||
    uploadState.fileName ||
    packageUrl.split('/').pop() ||
    '';
  const fileType = displayName
    ? getFileExtensionBadge(displayName, packageUrl)
    : '—';

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) onSelectFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onSelectFile(file);
  };

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        accept=".exe,.msi,.dmg,.pkg,.zip,.gz,.tgz,.7z,.deb,.rpm,.appimage,.apk,.aab,.ipa"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Primary Drag & Drop Glass Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative rounded-2xl border border-dashed p-5 transition-all duration-200 sm:p-6 ${
          dragOver
            ? 'border-[color:var(--bronze)] bg-[color:var(--surface-soft)]'
            : 'border-[color:var(--line)] studio-well'
        }`}
      >
        {isUploading ? (
          <div className="space-y-3.5 py-1">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[color:var(--line)] bg-white/80 dark:bg-white/[0.08]">
                  <Loader2
                    className="h-4 w-4 animate-spin text-[color:var(--bronze)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[color:var(--tx)]">
                    {displayName || t.studio.installer.statusUploading}
                  </p>
                  <p className="text-xs text-[color:var(--mut)] tabular-nums">
                    {t.studio.installer.statusUploading} · {fileSize || '—'}
                  </p>
                </div>
              </div>
              <span className="text-base font-bold tabular-nums text-[color:var(--tx)]">
                {uploadState.progress}%
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8C785B] to-[#1A1815] transition-all duration-150 dark:from-[#9275BE] dark:to-[#E9DFC8]"
                style={{ width: `${uploadState.progress}%` }}
              />
            </div>
          </div>
        ) : hasUploaded ? (
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#8C785B]/30 bg-white/85 text-[color:var(--tx)] shadow-xs dark:border-[#E9DFC8]/25 dark:bg-white/[0.1] dark:text-[#E9DFC8]">
                <FileArchive className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[color:var(--tx)]">
                  {displayName}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[color:var(--mut)] tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.studio.installer.statusConfirmed}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{fileType}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[color:var(--tx)]">
                    {fileSize || '—'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <a
                href={
                  packageFileName
                    ? `${packageUrl}?name=${encodeURIComponent(packageFileName)}`
                    : packageUrl
                }
                download={packageFileName || true}
                className="studio-btn-quiet inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studio.installer.verifyDownload}</span>
              </a>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="studio-btn-quiet inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.manage.replacePackage}</span>
              </button>
              <button
                type="button"
                onClick={onRemovePackage}
                aria-label={t.manage.removePackage}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.manage.removePackage}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-3 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#8C785B]/25 bg-white/85 text-[color:var(--tx)] shadow-xs dark:border-[#E9DFC8]/20 dark:bg-white/[0.08] dark:text-[#E9DFC8]">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-[color:var(--tx)]">
              {t.studio.installer.dropTitle}
            </h3>
            <p className="mt-1 text-xs text-[color:var(--mut)]">
              {t.studio.installer.supportedFormats} · {t.studio.installer.dropSubtitle}
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="studio-btn-quiet mt-4 inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.studio.installer.browseFile}</span>
            </button>
          </div>
        )}
      </div>

      {/* Upload Error Alert with Retry */}
      {uploadState.status === 'error' && uploadState.error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
        >
          <span className="flex min-w-0 items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{uploadState.error}</span>
          </span>
          {uploadState.lastFile && (
            <button
              type="button"
              onClick={onRetryUpload}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-rose-600/15 px-3 py-1.5 font-semibold hover:bg-rose-600/25 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.studio.installer.retryUpload}</span>
            </button>
          )}
        </div>
      )}

      {/* Compact 3-Column Package Summary */}
      <div className="grid grid-cols-1 divide-y divide-[color:var(--line)] rounded-2xl border border-[color:var(--line)] bg-white/55 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:bg-white/[0.03]">
        <div className="px-3.5 py-3">
          <span className="block text-[11px] font-medium text-[color:var(--mut)]">
            {t.studio.installer.fileTypeLabel}
          </span>
          <strong className="mt-0.5 block text-sm font-bold text-[color:var(--tx)]">
            {fileType}
          </strong>
        </div>
        <div className="px-3.5 py-3">
          <span className="block text-[11px] font-medium text-[color:var(--mut)]">
            {t.studio.installer.detectedSizeLabel}
          </span>
          <strong className="mt-0.5 block text-sm font-bold tabular-nums text-[color:var(--tx)]">
            {fileSize || '—'}
          </strong>
        </div>
        <div className="px-3.5 py-3">
          <span className="block text-[11px] font-medium text-[color:var(--mut)]">
            {t.studio.installer.uploadStatusLabel}
          </span>
          <strong className="mt-0.5 block text-sm font-bold text-[color:var(--tx)]">
            {isUploading
              ? `${t.studio.installer.statusUploading} (${uploadState.progress}%)`
              : uploadState.status === 'error'
                ? t.studio.installer.statusError
                : hasUploaded
                  ? t.studio.installer.statusConfirmed
                  : t.studio.installer.statusPending}
          </strong>
        </div>
      </div>
    </div>
  );
}
