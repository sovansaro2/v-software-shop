import type { CSSProperties } from 'react';
import { Check, Cpu, HardDrive, Layers, Monitor, Sparkles } from 'lucide-react';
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
  const animatedPrice = useAnimatedCounter(product.price ?? 0);

  const tagline = getProductTagline(product, lang);
  const description = getProductDescription(product, lang);

  const delayStyle = (step: number): CSSProperties => ({
    animationDelay: `${0.12 + step * 0.07}s`,
  });

  return (
    <aside
      aria-label={`${product.name} details panel`}
      aria-hidden={!open}
      className={`softly-panel glass flex flex-col gap-4 rounded-3xl p-5 shadow-2xl sm:p-6 ${
        open ? 'open' : ''
      } ${expanded ? 'expanded' : ''}`}
    >
      {/* Top Bar: Authentic macOS Traffic Light Buttons (Red ×, Yellow −, Green Fullscreen ⤢) */}
      <div className="flex items-center justify-between">
        <div className="group flex items-center gap-2">
          {/* Red Close Button (subtle monochrome stone at rest, subtle tint on hover) */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            title={t.panel.close}
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1A1815]/20 transition-all duration-200 hover:scale-110 group-hover:bg-[#1A1815]/75"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <path
                d="M3.2 3.2 L8.8 8.8 M8.8 3.2 L3.2 8.8"
                stroke="#FAF7F0"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Minimize / Restore Button */}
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
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1A1815]/20 transition-all duration-200 hover:scale-110 group-hover:bg-[#8C785B]"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <path
                d="M2.5 6 H9.5"
                stroke="#FAF7F0"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Fullscreen Expand / Collapse Button */}
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? t.panel.collapse : t.panel.expand}
            title={expanded ? t.panel.collapse : t.panel.expand}
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1A1815]/20 transition-all duration-200 hover:scale-110 group-hover:bg-[#3A342C]"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100"
            >
              {expanded ? (
                <path
                  d="M2.5 5.2 H5.2 V2.5 Z M9.5 6.8 H6.8 V9.5 Z"
                  fill="#FAF7F0"
                />
              ) : (
                <path
                  d="M2.6 2.6 H6.8 L2.6 6.8 Z M9.4 9.4 H5.2 L9.4 5.2 Z"
                  fill="#FAF7F0"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Subtle hint label on the right of the window bar */}
        <button
          type="button"
          onClick={onToggleExpand}
          className="text-[11px] font-medium text-[color:var(--mut)] transition-colors hover:text-[color:var(--tx)]"
        >
          {expanded ? t.panel.collapse : t.panel.expand}
        </button>
      </div>

      {/* Main Content Area: Compact Right Panel vs Expanded Fullscreen View */}
      {!expanded ? (
        /* COMPACT RIGHT PANEL MODE */
        <div key={product.id} className="flex min-h-0 flex-1 flex-col gap-4">
          {/* App Header Row */}
          <div className="rise flex items-center gap-3.5" style={delayStyle(0)}>
            <div
              className="relative grid h-16 w-16 flex-none place-items-center overflow-hidden rounded-[22%] shadow-lg"
              style={{ background: getGradient(product.colors) }}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
              <ProductAppGlyph
                iconId={product.icon}
                className="relative h-[60%] w-[60%]"
              />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xl font-bold">{product.name}</div>
              <div className="truncate text-sm text-[color:var(--mut)]">
                {tagline}
              </div>
            </div>
          </div>

          {/* Feature Chips */}
          <div className="flex flex-wrap gap-2">
            {product.features.map((feat, idx) => (
              <span
                key={feat}
                className="rise rounded-full bg-[color:var(--surface-soft)] px-3 py-1 text-[13px] font-medium text-[color:var(--tx)]"
                style={delayStyle(idx + 1)}
              >
                {feat}
              </span>
            ))}
          </div>

          {/* Short Description */}
          <p
            className="rise line-clamp-4 text-xs leading-relaxed text-[color:var(--mut)]"
            style={delayStyle(3)}
          >
            {description}
          </p>

          {/* Version / Size / Animated Price 3-Column Grid */}
          <div
            className="rise mt-auto grid grid-cols-3 gap-2.5"
            style={delayStyle(4)}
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
                className="rounded-2xl bg-[color:var(--surface-soft)] p-2.5 text-center text-xs text-[color:var(--mut)]"
              >
                {label}
                <b className="mt-0.5 block text-[15px] text-[color:var(--tx)] tabular-nums">
                  {val}
                </b>
              </div>
            ))}
          </div>

          {/* Shimmering Gradient Purchase CTA Button */}
          <button
            type="button"
            className="shine rise rounded-2xl py-3.5 text-base font-bold text-white transition duration-200 hover:-translate-y-0.5 active:scale-[.97]"
            style={{
              ...delayStyle(5),
              background: getGradient(product.colors),
              boxShadow: `0 12px 24px -10px ${product.colors[1]}`,
            }}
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
              <div
                className="relative grid h-20 w-20 flex-none place-items-center overflow-hidden rounded-[23%] shadow-xl sm:h-24 sm:w-24"
                style={{ background: getGradient(product.colors) }}
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 to-transparent" />
                <ProductAppGlyph
                  iconId={product.icon}
                  className="relative h-[60%] w-[60%]"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-extrabold text-[color:var(--tx)] sm:text-3xl">
                    {product.name}
                  </h2>
                  <span className="rounded-full bg-[color:var(--surface-soft)] px-3 py-0.5 text-xs font-semibold text-[color:var(--tx)] tabular-nums">
                    v{product.version}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[color:var(--mut)] sm:text-base">
                  {tagline}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.features.map((feat) => (
                    <span
                      key={feat}
                      className="rounded-full bg-[color:var(--surface-soft)] px-3 py-1 text-xs font-semibold text-[color:var(--tx)]"
                    >
                      {feat}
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
                className="shine min-w-[210px] rounded-2xl px-7 py-3.5 text-base font-bold text-white transition duration-200 hover:-translate-y-0.5 active:scale-[.97]"
                style={{
                  background: getGradient(product.colors),
                  boxShadow: `0 14px 28px -10px ${product.colors[1]}`,
                }}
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
                <Sparkles className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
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
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 sm:p-5">
                <h3 className="text-sm font-bold text-[color:var(--tx)]">
                  {t.panel.overview}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--mut)]">
                  {description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {product.screenshots.map((shotId) => (
                  <AppScreenshotPreview key={shotId} screenshotId={shotId} />
                ))}
              </div>
            </div>

            {/* Right 5 Columns: System Requirements & Release Notes */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 sm:p-5">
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
                <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 sm:p-5">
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
