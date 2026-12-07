import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type PointerEvent,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { ProductAppIcon, ProductAppGlyph, getIconPalette } from '../products/ProductAppIcon';
import {
  PRESET_ICON_IDS,
  isUploadedAssetUrl,
} from '../../lib/softwareValidation';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import type { AssetUploadState } from './studioTypes';

interface IconStudio3DProps {
  iconValue: string;
  uploadState: AssetUploadState;
  onSelectFile: (file: File) => void;
  onSelectPreset: (presetId: string) => void;
  onRemoveCustomIcon: () => void;
  onRetryUpload: () => void;
}

export function IconStudio3D({
  iconValue,
  uploadState,
  onSelectFile,
  onSelectPreset,
  onRemoveCustomIcon,
  onRetryUpload,
}: IconStudio3DProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const prefersReduced = useReducedMotion();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  const isCustomUploaded = isUploadedAssetUrl(iconValue);
  const isUploading = uploadState.status === 'uploading';
  const palette = getIconPalette(iconValue);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 8,
      ry: nx * 8,
      gx: 50 - nx * 55,
      gy: 38 - ny * 55,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      onSelectFile(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`relative overflow-hidden rounded-2xl p-4 transition-colors duration-200 sm:p-5 ${
        dragOver
          ? 'border border-dashed border-[color:var(--bronze)] bg-[color:var(--surface-soft)]'
          : 'studio-icon-showcase'
      }`}
    >
      {/* Subtle Top Glass Specular Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-white/20"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        {/* Grounded Interactive 3D Icon Stage */}
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{ perspective: '900px' }}
          className="relative mx-auto flex h-[124px] w-[124px] shrink-0 items-center justify-center sm:mx-0"
        >
          {/* Subtle surface glow strictly behind built-in metallic placeholders */}
          {!isCustomUploaded && (
            <div
              aria-hidden="true"
              className="studio-cosmic-halo pointer-events-none absolute -inset-2 rounded-full blur-md"
            />
          )}

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            aria-label={t.studio.iconStudio.browseBtn}
            style={{
              transform: prefersReduced
                ? undefined
                : tilt.active
                  ? `translateY(-1.5px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                  : 'translateY(0) rotateX(0deg) rotateY(0deg)',
              transformStyle: 'preserve-3d',
              transition: tilt.active
                ? 'transform 90ms ease-out'
                : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="group relative h-[112px] w-[112px] cursor-pointer rounded-[24%] active:scale-[0.985] focus:outline-none"
          >
            {isCustomUploaded ? (
              /* Preserve original uploaded artwork cleanly — zero forced metallic frame or dark backdrop */
              <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[22%] border border-black/[0.08] shadow-[0_4px_12px_-6px_rgba(20,18,16,0.22)] dark:border-white/[0.12] dark:shadow-[0_6px_14px_-6px_rgba(0,0,0,0.48)]">
                <img
                  src={iconValue}
                  alt="Application icon preview"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />

                {/* Hover or Uploading Overlay */}
                <span
                  className={`absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/48 text-white backdrop-blur-[2px] transition-opacity duration-150 ${
                    isUploading
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span className="text-xs font-bold tabular-nums">
                        {uploadState.progress}%
                      </span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      <span className="text-[11px] font-semibold">
                        {t.studio.iconStudio.replaceBtn}
                      </span>
                    </>
                  )}
                </span>
              </span>
            ) : (
              /* Built-in metallic placeholder icon with restrained grounded bevel */
              <span
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[24%] border border-white/15"
                style={{
                  background: palette.gradient,
                  boxShadow:
                    '0 6px 16px -8px rgba(18, 16, 14, 0.42), inset 0 1px 0 rgba(255, 252, 245, 0.3), inset 0 -1px 4px rgba(0, 0, 0, 0.32)',
                }}
              >
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/18 via-transparent to-black/14" />
                <ProductAppGlyph
                  iconId={iconValue}
                  className="relative h-[58%] w-[58%]"
                />

                {/* Subtle pointer-only specular sheen for built-in metallic placeholders */}
                {!prefersReduced && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
                    style={{
                      opacity: tilt.active ? 0.55 : 0,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.32) 0%, transparent 65%)`,
                    }}
                  />
                )}

                {/* Hover or Uploading Overlay */}
                <span
                  className={`absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/48 text-white backdrop-blur-[2px] transition-opacity duration-150 ${
                    isUploading
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span className="text-xs font-bold tabular-nums">
                        {uploadState.progress}%
                      </span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      <span className="text-[11px] font-semibold">
                        {t.studio.iconStudio.browseBtn}
                      </span>
                    </>
                  )}
                </span>
              </span>
            )}
          </button>
        </div>

        {/* Right Controls */}
        <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">
          <div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
              <h3 className="text-sm font-bold text-[color:var(--tx)]">
                {t.studio.iconStudio.title}
              </h3>
              {isCustomUploaded && !isUploading && uploadState.status !== 'error' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.studio.iconStudio.uploadedConfirmed}</span>
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[color:var(--mut)]">
              {dragOver
                ? t.studio.iconStudio.dropHint
                : t.studio.iconStudio.subtitle}
            </p>
          </div>

          {/* Live Upload Progress Bar */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-[color:var(--tx)]">
                <span className="truncate">{uploadState.fileName || '...'}</span>
                <span className="tabular-nums">{uploadState.progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#1A1815] transition-all duration-150 dark:bg-[#E9DFC8]"
                  style={{ width: `${uploadState.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Feedback with One-Click Retry */}
          {uploadState.status === 'error' && uploadState.error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300"
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{uploadState.error}</span>
              </span>
              {uploadState.lastFile && (
                <button
                  type="button"
                  onClick={onRetryUpload}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-rose-600/15 px-2.5 py-1 font-semibold hover:bg-rose-600/25 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>{t.studio.iconStudio.retryBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* Action Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="studio-btn-quiet inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {isCustomUploaded ? (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isCustomUploaded
                  ? t.studio.iconStudio.replaceBtn
                  : t.studio.iconStudio.browseBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowPresets((prev) => !prev)}
              className="inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-[color:var(--mut)] transition hover:bg-black/[0.04] hover:text-[color:var(--tx)] dark:hover:bg-white/[0.06] cursor-pointer"
            >
              {showPresets
                ? t.studio.iconStudio.hidePresets
                : t.studio.iconStudio.presetGallery}
            </button>

            {isCustomUploaded && (
              <button
                type="button"
                disabled={isUploading}
                onClick={onRemoveCustomIcon}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studio.iconStudio.removeBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Metallic Preset Icon Drawer */}
      {showPresets && (
        <div className="mt-4 border-t border-[color:var(--line)] pt-3.5">
          <div className="flex flex-wrap gap-2">
            {PRESET_ICON_IDS.map((presetId) => {
              const active = iconValue === presetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => onSelectPreset(presetId)}
                  aria-label={`Select metallic preset ${presetId}`}
                  className={`rounded-xl p-0.5 transition cursor-pointer ${
                    active
                      ? 'ring-2 ring-[color:var(--bronze)] ring-offset-2 ring-offset-transparent'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductAppIcon iconId={presetId} size="xs" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
