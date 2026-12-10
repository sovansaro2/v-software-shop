import { useState, type PointerEvent } from 'react';
import {
  Calendar,
  Check,
  Cpu,
  HardDrive,
  Layers,
  Monitor,
} from 'lucide-react';
import { ProductAppGlyph, getIconPalette } from '../products/ProductAppIcon';
import { AppScreenshotPreview } from '../products/AppScreenshotPreview';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguageStore } from '../../store/languageStore';
import { useToastStore } from '../../store/toastStore';
import { getTranslations } from '../../i18n/translations';
import {
  isUploadedAssetUrl,
  type SoftwareFormInput,
} from '../../lib/softwareValidation';
import { formatPlatforms } from '../../utils/format';
import { StudioPanel } from './StudioGlass';

export type PreviewMode = 'compact' | 'expanded';

interface StudioLivePreviewProps {
  form: SoftwareFormInput;
  parsedPrice: number;
  initialMode?: PreviewMode;
  className?: string;
}

/**
 * Floating Glass Live Store Preview inspired by V Software's homepage macOS Inspector Panel.
 * Features macOS traffic-light dots, Compact vs Expanded Detail view toggle, subtle cosmic halo
 * behind a large 3D metallic app icon, and non-transactional preview buttons.
 */
export function StudioLivePreview({
  form,
  parsedPrice,
  initialMode = 'compact',
  className = '',
}: StudioLivePreviewProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const showToast = useToastStore((state) => state.showToast);
  const prefersReduced = useReducedMotion();
  const [previewMode, setPreviewMode] = useState<PreviewMode>(initialMode);
  const [iconTilt, setIconTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleIconPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setIconTilt({ rx: -ny * 6, ry: nx * 6, active: true });
  };

  const handleIconPointerLeave = () => {
    setIconTilt({ rx: 0, ry: 0, active: false });
  };

  const isFree = parsedPrice <= 0;
  const isCustomIcon = isUploadedAssetUrl(form.icon);
  const palette = getIconPalette(form.icon);

  const appName = form.name.trim() || t.manage.previewUntitled;
  const appTagline = form.tagline.trim() || t.manage.previewNoTagline;
  const appDescription =
    form.description.trim() || t.manage.previewNoTagline;
  const versionText = form.version.trim() || '1.0.0';
  const sizeText = form.fileSize.trim() || '—';
  const releaseText = form.releaseDate.trim() || '—';
  const priceLabel = isFree ? t.panel.free : `$${parsedPrice}`;
  const platformsText =
    form.platforms.length > 0 ? formatPlatforms(form.platforms) : '—';
  const nonEmptyReqs = form.requirements.filter((r) => r.trim().length > 0);
  const nonEmptyNotes = form.changelogNotes.filter((n) => n.trim().length > 0);

  const handlePreviewButtonClick = () => {
    showToast(t.studio.preview.previewOnlyToast, 'info');
  };

  return (
    <StudioPanel elevated className={`flex flex-col overflow-hidden ${className}`}>
      {/* Top Bar: macOS Window Dots + Compact / Expanded Toggle */}
      <div className="flex items-center justify-between gap-2 border-b border-[color:var(--line)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full border border-[#E0443E]/70 bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#DEA123]/70 bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#1AAB29]/70 bg-[#27C93F]" />
          </div>
          <span className="ml-0.5 text-[11px] font-semibold text-[color:var(--mut)]">
            {t.studio.preview.title}
          </span>
        </div>

        {/* Compact Panel vs Expanded Detail Segmented Control */}
        <div
          role="tablist"
          aria-label={t.studio.preview.title}
          className="inline-flex items-center rounded-lg border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-0.5"
        >
          {(['compact', 'expanded'] as PreviewMode[]).map((mode) => {
            const active = previewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPreviewMode(mode)}
                className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-white text-[color:var(--tx)] shadow-xs dark:bg-white/[0.15] dark:text-[color:var(--ink)]'
                    : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
                }`}
              >
                {mode === 'compact'
                  ? t.studio.preview.compactMode
                  : t.studio.preview.expandedMode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Body */}
      <div className="glass-scroll max-h-[calc(100vh-185px)] space-y-3 overflow-y-auto p-4">
        {/* Grounded Hero App Icon (Original Artwork Preserved; Metallic for Built-in Presets Only) */}
        <div className="relative flex flex-col items-center pt-1 text-center">
          <div
            onPointerMove={handleIconPointerMove}
            onPointerLeave={handleIconPointerLeave}
            style={{ perspective: '800px' }}
            className="relative mb-2.5 flex h-[84px] w-[84px] items-center justify-center"
          >
            <div
              style={{
                transform: prefersReduced
                  ? undefined
                  : iconTilt.active
                    ? `translateY(-1px) rotateX(${iconTilt.rx}deg) rotateY(${iconTilt.ry}deg)`
                    : 'translateY(0) rotateX(0deg) rotateY(0deg)',
                transformStyle: 'preserve-3d',
                transition: iconTilt.active
                  ? 'transform 90ms ease-out'
                  : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative h-[74px] w-[74px]"
            >
              {isCustomIcon ? (
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[22%] border border-black/[0.08] shadow-[0_3px_10px_-5px_rgba(20,18,16,0.2)] dark:border-white/[0.12] dark:shadow-[0_4px_12px_-5px_rgba(0,0,0,0.45)]">
                  <img
                    src={form.icon}
                    alt=""
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div
                  className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[23%] border border-white/15"
                  style={{
                    background: palette.gradient,
                    boxShadow:
                      '0 5px 14px -7px rgba(18, 16, 14, 0.4), inset 0 1px 0 rgba(255, 252, 245, 0.28)',
                  }}
                >
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/18 via-transparent to-black/14" />
                  <ProductAppGlyph
                    iconId={form.icon}
                    className="relative h-[58%] w-[58%]"
                  />
                </div>
              )}
            </div>
          </div>

          <h3 className="max-w-full truncate text-base font-bold text-[color:var(--tx)]">
            {appName}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[color:var(--mut)]">
            {appTagline}
          </p>

          {/* Unboxed Metadata Line */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-[color:var(--mut)] tabular-nums">
            <span className="text-[color:var(--tx)]">{platformsText}</span>
            <span aria-hidden="true" className="text-[color:var(--bronze)]">
              ·
            </span>
            <span>v{versionText}</span>
            <span aria-hidden="true" className="text-[color:var(--bronze)]">
              ·
            </span>
            <span>{releaseText}</span>
          </div>
        </div>

        {/* Hairline-Divided 3-Column Spec Strip */}
        <div className="grid grid-cols-3 divide-x divide-[color:var(--line)] rounded-xl border border-[color:var(--line)] bg-white/65 py-2 dark:bg-white/[0.04]">
          <div className="px-2 text-center">
            <span className="block text-[10px] text-[color:var(--mut)]">
              {t.panel.version}
            </span>
            <strong className="mt-0.5 block truncate font-mono text-xs font-bold text-[color:var(--tx)] tabular-nums">
              v{versionText}
            </strong>
          </div>
          <div className="px-2 text-center">
            <span className="block text-[10px] text-[color:var(--mut)]">
              {t.panel.size}
            </span>
            <strong className="mt-0.5 block truncate font-mono text-xs font-bold text-[color:var(--tx)] tabular-nums">
              {sizeText}
            </strong>
          </div>
          <div className="px-2 text-center">
            <span className="block text-[10px] text-[color:var(--mut)]">
              {t.panel.price}
            </span>
            <strong className="mt-0.5 block truncate font-mono text-xs font-bold text-[color:var(--tx)] tabular-nums">
              {priceLabel}
            </strong>
          </div>
        </div>

        {form.sha256 && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[color:var(--line)] bg-white/50 px-2.5 py-1.5 font-mono text-[10px] text-[color:var(--mut)] dark:bg-white/[0.03]">
            <span className="shrink-0 uppercase tracking-wider">{t.panel.sha256}</span>
            <span className="truncate text-[color:var(--tx)]">
              {form.sha256.length > 18
                ? `${form.sha256.slice(0, 10)}…${form.sha256.slice(-6)}`
                : form.sha256}
            </span>
          </div>
        )}

        {/* Screenshots Strip (Compact) or Full Gallery + Detail Sections (Expanded) */}
        {previewMode === 'compact' ? (
          <>
            {form.description.trim() && (
              <p className="line-clamp-2 text-xs leading-relaxed text-[color:var(--mut)]">
                {form.description.trim()}
              </p>
            )}

            {form.screenshots.length > 0 ? (
              <div className="grid grid-cols-3 gap-1.5">
                {form.screenshots.slice(0, 3).map((shot, idx) => (
                  <div
                    key={`${shot}-${idx}`}
                    className="overflow-hidden rounded-lg border border-[color:var(--line)] bg-[color:var(--surface-soft)]"
                  >
                    {isUploadedAssetUrl(shot) ? (
                      <img
                        src={shot}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      <div className="aspect-video w-full overflow-hidden">
                        <AppScreenshotPreview screenshotId={shot} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[color:var(--line)] py-2.5 text-center text-[11px] text-[color:var(--mut)]">
                {t.studio.preview.noScreenshots}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            {/* 4-Metric Technical Mini Grid */}
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded-xl bg-[color:var(--surface-soft)] p-2">
                <div className="flex items-center gap-1.5 text-[10px] text-[color:var(--mut)]">
                  <Monitor className="h-3 w-3 text-[color:var(--bronze)]" />
                  <span>{t.panel.osLabel}</span>
                </div>
                <strong className="mt-0.5 block truncate text-xs text-[color:var(--tx)]">
                  {platformsText}
                </strong>
              </div>
              <div className="rounded-xl bg-[color:var(--surface-soft)] p-2">
                <div className="flex items-center gap-1.5 text-[10px] text-[color:var(--mut)]">
                  <HardDrive className="h-3 w-3 text-[color:var(--bronze)]" />
                  <span>{t.panel.sizeLabel}</span>
                </div>
                <strong className="mt-0.5 block truncate text-xs text-[color:var(--tx)] tabular-nums">
                  {sizeText}
                </strong>
              </div>
              <div className="rounded-xl bg-[color:var(--surface-soft)] p-2">
                <div className="flex items-center gap-1.5 text-[10px] text-[color:var(--mut)]">
                  <Layers className="h-3 w-3 text-[color:var(--bronze)]" />
                  <span>{t.panel.categoryLabel}</span>
                </div>
                <strong className="mt-0.5 block truncate text-xs capitalize text-[color:var(--tx)]">
                  {form.category}
                </strong>
              </div>
              <div className="rounded-xl bg-[color:var(--surface-soft)] p-2">
                <div className="flex items-center gap-1.5 text-[10px] text-[color:var(--mut)]">
                  <Calendar className="h-3 w-3 text-[color:var(--bronze)]" />
                  <span>{t.panel.releaseLabel}</span>
                </div>
                <strong className="mt-0.5 block truncate text-xs text-[color:var(--tx)] tabular-nums">
                  {releaseText}
                </strong>
              </div>
            </div>

            {/* Full Overview */}
            <div className="rounded-xl border border-[color:var(--line)] bg-white/55 p-2.5 dark:bg-white/[0.03]">
              <h4 className="text-[11px] font-bold text-[color:var(--tx)]">
                {t.panel.overview}
              </h4>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[color:var(--mut)]">
                {appDescription}
              </p>
            </div>

            {/* Full Screenshot Gallery */}
            {form.screenshots.length > 0 && (
              <div className="space-y-1.5">
                {form.screenshots.map((shot, idx) => (
                  <div
                    key={`${shot}-${idx}`}
                    className="overflow-hidden rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)]"
                  >
                    {isUploadedAssetUrl(shot) ? (
                      <img
                        src={shot}
                        alt={`Preview ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="max-h-[164px] w-full bg-black/5 object-contain dark:bg-black/30"
                      />
                    ) : (
                      <AppScreenshotPreview screenshotId={shot} />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* System Requirements */}
            {nonEmptyReqs.length > 0 && (
              <div className="rounded-xl border border-[color:var(--line)] bg-white/55 p-2.5 dark:bg-white/[0.03]">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[color:var(--tx)]">
                  <Cpu className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
                  <span>{t.panel.requirements}</span>
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[color:var(--mut)]">
                  {nonEmptyReqs.map((req, idx) => (
                    <li key={`${req}-${idx}`} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--tx)]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Release Notes */}
            {nonEmptyNotes.length > 0 && (
              <div className="rounded-xl border border-[color:var(--line)] bg-white/55 p-2.5 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between text-[11px] font-bold text-[color:var(--tx)]">
                  <span>
                    {t.panel.changelog} · v{form.changelogVersion || versionText}
                  </span>
                  <span className="font-normal text-[color:var(--mut)] tabular-nums">
                    {form.changelogDate || releaseText}
                  </span>
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[color:var(--mut)]">
                  {nonEmptyNotes.map((note, idx) => (
                    <li key={`${note}-${idx}`}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Non-Transactional Storefront Preview Action Button */}
        <div className="pt-0.5">
          <button
            type="button"
            onClick={handlePreviewButtonClick}
            className="studio-btn-champagne w-full rounded-xl py-2.5 text-xs font-bold cursor-pointer"
          >
            {isFree
              ? t.panel.downloadFree
              : `${t.panel.buy} · $${parsedPrice}`}
          </button>
        </div>
      </div>
    </StudioPanel>
  );
}
