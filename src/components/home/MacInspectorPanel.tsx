import type { CSSProperties } from 'react';
import { Calendar, Check, Cpu, HardDrive, Layers, Monitor } from 'lucide-react';
import type { Product } from '../../types/product';
import {
  getGradient,
  getProductDescription,
  getProductTagline,
} from '../../data/products';
import { ProductAppGlyph } from '../products/ProductAppIcon';
import { AppScreenshotPreview } from '../products/AppScreenshotPreview';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';
import { formatPlatforms } from '../../utils/format';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { useToastStore } from '../../store/toastStore';
import { isUploadedAssetUrl } from '../../lib/softwareValidation';

interface MacInspectorPanelProps {
  product: Product;
  open: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
}

/**
 * Softly v2 Right Workspace Panel & Fullscreen Detail Window:
 * - Authentic macOS Traffic-Light Buttons on top-left (Red ×, Yellow −, Green Fullscreen ⤢)
 * - Fully bilingual (Khmer / English) via useLanguageStore.
 */
export function MacInspectorPanel({
  product,
  open,
  expanded,
  onToggleExpand,
  onClose,
}: MacInspectorPanelProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const showToast = useToastStore((state) => state.showToast);
  const animatedPrice = useAnimatedCounter(product.price ?? 0);

  const tagline = getProductTagline(product, lang);
  const description = getProductDescription(product, lang);

  const handlePrimaryAction = () => {
    if (
      product.isFree &&
      product.packageUrl &&
      isUploadedAssetUrl(product.packageUrl)
    ) {
      const downloadHref = product.packageFileName
        ? `${product.packageUrl}?name=${encodeURIComponent(product.packageFileName)}`
        : product.packageUrl;
      const anchor = document.createElement('a');
      anchor.href = downloadHref;
      anchor.download = product.packageFileName || `${product.slug}`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }

    const msg = product.isFree
      ? lang === 'km'
        ? `កំពុងទាញយក ${product.name} v${product.version}`
        : `Downloading ${product.name} v${product.version}`
      : lang === 'km'
        ? `បានជ្រើសរើស ${product.name} ($${product.price}) · ត្រៀមសម្រាប់ភ្ជាប់ប្រព័ន្ធទូទាត់`
        : `Selected ${product.name} ($${product.price}) · Ready for payment checkout`;
    showToast(msg, 'success');
  };

  const delayStyle = (step: number): CSSProperties => ({
    animationDelay: `${0.12 + step * 0.07}s`,
  });

  return (
    <aside
      aria-label={`${product.name} details panel`}
      aria-hidden={!open}
      className={`softly-panel studio-glass-elevated flex flex-col gap-4 rounded-3xl p-5 sm:p-6 ${
        open ? 'open' : ''
      } ${expanded ? 'expanded' : ''}`}
    >
      {/* Top Bar: Authentic macOS Traffic Light Buttons (Red ×, Yellow −, Green Fullscreen ⤢) */}
      <div className="flex items-center">
        <div className="group flex items-center gap-2">
          {/* Red Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            title={t.panel.close}
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#E0443E]/80 bg-[#FF5F56] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <path
                d="M3.2 3.2 L8.8 8.8 M8.8 3.2 L3.2 8.8"
                stroke="#4D0000"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Yellow Minimize / Restore Button */}
          <button
            type="button"
            onClick={() => {
              if (expanded) {
                onToggleExpand();
              } else {
                onClose();
              }
            }}
            aria-label={expanded ? t.panel.restore : t.panel.minimize}
            title={expanded ? t.panel.restore : t.panel.minimize}
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#DEA123]/80 bg-[#FFBD2E] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <path
                d="M2.5 6 H9.5"
                stroke="#995700"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Green Fullscreen Expand / Collapse Button */}
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? t.panel.restore : 'Fullscreen'}
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#1AAB29]/80 bg-[#27C93F] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100"
            >
              {expanded ? (
                <path
                  d="M2.5 5.2 H5.2 V2.5 Z M9.5 6.8 H6.8 V9.5 Z"
                  fill="#006500"
                />
              ) : (
                <path
                  d="M2.6 2.6 H6.8 L2.6 6.8 Z M9.4 9.4 H5.2 L9.4 5.2 Z"
                  fill="#006500"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Main Content Area: Compact Right Panel vs Expanded Fullscreen View */}
      {!expanded ? (
        /* COMPACT RIGHT PANEL MODE */
        <div key={product.id} className="flex min-h-0 flex-1 flex-col gap-4">
          {/* App Header Row */}
          <div className="rise flex items-center gap-3.5" style={delayStyle(0)}>
            {isUploadedAssetUrl(product.icon) ? (
              <div
                className="relative h-16 w-16 flex-none overflow-hidden rounded-[22%] border border-[color:var(--line)]"
                style={{ boxShadow: 'var(--shadow-sm)' }}
              >
                <img
                  src={product.icon}
                  alt=""
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                className="relative grid h-16 w-16 flex-none place-items-center overflow-hidden rounded-[22%] border border-white/15"
                style={{
                  background: getGradient(product.colors),
                  boxShadow:
                    '0 6px 16px -8px rgba(20, 18, 16, 0.36), inset 0 1px 0 rgba(255, 252, 245, 0.28)',
                }}
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
                <ProductAppGlyph
                  iconId={product.icon}
                  className="relative h-[60%] w-[60%]"
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate text-xl font-bold">{product.name}</div>
              <div className="truncate text-sm text-[color:var(--mut)]">
                {tagline}
              </div>
            </div>
          </div>

          {/* Clean Unboxed Feature Metadata (Zero-Pill Editorial Discipline) */}
          <div
            className="rise flex flex-wrap items-center gap-2 border-y border-[color:var(--line)] py-2.5 text-xs font-semibold text-[color:var(--tx)]"
            style={delayStyle(1)}
          >
            {product.features.map((feat, idx) => (
              <span key={feat} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#8C785B]/75">
                    ·
                  </span>
                )}
                <span>{feat}</span>
              </span>
            ))}
          </div>

          {/* Short Description */}
          <p
            className="rise line-clamp-4 text-[13px] leading-relaxed text-[color:var(--mut)]"
            style={delayStyle(2)}
          >
            {description}
          </p>

          {/* Architectural Hairline-Divided Spec Strip (Version / Size / Price) */}
          <div
            className="rise mt-auto grid grid-cols-3 divide-x divide-[color:var(--line)] rounded-2xl border border-[color:var(--line)] bg-white/65 py-3 dark:bg-white/[0.05]"
            style={delayStyle(3)}
          >
            {(
              [
                [t.panel.version, product.version],
                [t.panel.size, product.fileSize ?? '180 MB'],
                [
                  t.panel.price,
                  product.isFree ? t.panel.free : `$${animatedPrice}`,
                ],
              ] as [string, string][]
            ).map(([label, val]) => (
              <div
                key={label}
                className="px-2 text-center text-[11px] text-[color:var(--mut)]"
              >
                {label}
                <b className="mt-0.5 block text-[15px] text-[color:var(--tx)] tabular-nums">
                  {val}
                </b>
              </div>
            ))}
          </div>

          {/* Grounded Primary Action CTA */}
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="studio-btn-champagne rise rounded-2xl py-3.5 text-base font-bold"
            style={delayStyle(4)}
          >
            {product.isFree
              ? t.panel.downloadFree
              : `${t.panel.buy} · $${product.price}`}
          </button>
        </div>
      ) : (
        /* EXPANDED FULLSCREEN WORKSPACE DETAILS MODE */
        <div
          key={`${product.id}-expanded`}
          className="glass-scroll flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pr-1"
        >
          {/* Top Fullscreen Hero Header */}
          <div className="flex flex-col justify-between gap-5 border-b border-[color:var(--line)] pb-6 md:flex-row md:items-center">
            <div className="flex items-center gap-5">
              {isUploadedAssetUrl(product.icon) ? (
                <div
                  className="relative h-20 w-20 flex-none overflow-hidden rounded-[23%] border border-[color:var(--line)] sm:h-24 sm:w-24"
                  style={{ boxShadow: 'var(--shadow-sm)' }}
                >
                  <img
                    src={product.icon}
                    alt=""
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="relative grid h-20 w-20 flex-none place-items-center overflow-hidden rounded-[23%] border border-white/15 sm:h-24 sm:w-24"
                  style={{
                    background: getGradient(product.colors),
                    boxShadow:
                      '0 8px 20px -10px rgba(20, 18, 16, 0.38), inset 0 1px 0 rgba(255, 252, 245, 0.28)',
                  }}
                >
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/22 to-transparent" />
                  <ProductAppGlyph
                    iconId={product.icon}
                    className="relative h-[60%] w-[60%]"
                  />
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="text-2xl font-extrabold text-[color:var(--tx)] sm:text-3xl">
                    {product.name}
                  </h2>
                  <span className="text-xs font-semibold text-[color:var(--bronze)] tabular-nums">
                    v{product.version}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[color:var(--mut)] sm:text-base">
                  {tagline}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[color:var(--tx)]">
                  {product.features.map((feat, idx) => (
                    <span key={feat} className="inline-flex items-center gap-2">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#8C785B]/75">
                          ·
                        </span>
                      )}
                      <span>{feat}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Purchase Module inside Fullscreen Header */}
            <div className="flex flex-col items-start gap-2.5 md:items-end">
              <div className="text-xs text-[color:var(--mut)]">
                {t.panel.personalLicense} · {formatPlatforms(product.platforms)}
              </div>
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="studio-btn-champagne min-w-[200px] rounded-2xl px-7 py-3.5 text-base font-bold"
              >
                {product.isFree
                  ? t.panel.downloadFree
                  : `${t.panel.buyNow} · $${product.price}`}
              </button>
            </div>
          </div>

          {/* 4-Column Quick Technical Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-[color:var(--surface-soft)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[color:var(--mut)]">
                <Monitor className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
                <span>{t.panel.osLabel}</span>
              </div>
              <b className="mt-1 block text-sm text-[color:var(--tx)]">
                {formatPlatforms(product.platforms)}
              </b>
            </div>

            <div className="rounded-2xl bg-[color:var(--surface-soft)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[color:var(--mut)]">
                <HardDrive className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
                <span>{t.panel.sizeLabel}</span>
              </div>
              <b className="mt-1 block text-sm text-[color:var(--tx)] tabular-nums">
                {product.fileSize ?? '180 MB'}
              </b>
            </div>

            <div className="rounded-2xl bg-[color:var(--surface-soft)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[color:var(--mut)]">
                <Layers className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
                <span>{t.panel.categoryLabel}</span>
              </div>
              <b className="mt-1 block text-sm capitalize text-[color:var(--tx)]">
                {product.category}
              </b>
            </div>

            <div className="rounded-2xl bg-[color:var(--surface-soft)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[color:var(--mut)]">
                <Calendar className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
                <span>{t.panel.releaseLabel}</span>
              </div>
              <b className="mt-1 block text-sm text-[color:var(--tx)] tabular-nums">
                {product.releaseDate ?? 'Nov 2026'}
              </b>
            </div>
          </div>

          {/* Two-Column Full Details Body */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 Columns: Full Description & Application Window Previews */}
            <div className="space-y-5 lg:col-span-7">
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 dark:bg-white/[0.04] sm:p-5">
                <h3 className="text-sm font-bold text-[color:var(--tx)]">
                  {t.panel.overview}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--mut)]">
                  {description}
                </p>
              </div>

              {product.screenshots.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {product.screenshots.map((shotId, idx) => (
                    <div
                      key={`${shotId}-${idx}`}
                      className={
                        product.screenshots.length % 2 === 1 && idx === 0
                          ? 'sm:col-span-2'
                          : ''
                      }
                    >
                      <AppScreenshotPreview screenshotId={shotId} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right 5 Columns: System Requirements & Release Notes */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 dark:bg-white/[0.04] sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[color:var(--tx)]">
                  <Cpu className="h-4 w-4 text-[color:var(--bronze)]" />
                  <span>{t.panel.requirements}</span>
                </div>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[color:var(--mut)] sm:text-sm">
                  {product.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--tx)]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {product.changelog && product.changelog.length > 0 && (
                <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 dark:bg-white/[0.04] sm:p-5">
                  <h3 className="text-sm font-bold text-[color:var(--tx)]">
                    {t.panel.changelog}
                  </h3>
                  <div className="mt-3 space-y-4">
                    {product.changelog.map((entry) => (
                      <div key={entry.version} className="text-xs sm:text-sm">
                        <div className="flex items-center justify-between font-semibold text-[color:var(--tx)]">
                          <span className="tabular-nums">v{entry.version}</span>
                          <span className="text-xs text-[color:var(--mut)]">
                            {entry.date}
                          </span>
                        </div>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[color:var(--mut)]">
                          {entry.changes.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
