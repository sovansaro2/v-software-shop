import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Copy, Cpu, Download, Hash, Loader2 } from 'lucide-react';
import type {
  Product,
  ProductChangelogEntry,
  ProductPlatform,
} from '../../types/product';
import {
  getGradient,
  getProductDescription,
  getProductTagline,
} from '../../data/products';
import { ProductAppGlyph } from '../products/ProductAppIcon';
import { AppScreenshotPreview } from '../products/AppScreenshotPreview';
import { PlatformVectorIcon } from '../studio/StudioGlass';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { formatPlatforms } from '../../utils/format';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { useToastStore } from '../../store/toastStore';
import { useAuth } from '../../context/AuthContext';
import { isUploadedAssetUrl } from '../../lib/softwareValidation';
import { downloadProtectedSoftware } from '../../services/softwareService';

const CheckoutModal = lazy(() =>
  import('../payments/CheckoutModal').then((mod) => ({
    default: mod.CheckoutModal,
  }))
);

interface MacInspectorPanelProps {
  product: Product;
  open: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
}

function detectClientOS(): ProductPlatform | null {
  if (typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent || '';
  const platform =
    (
      navigator as Navigator & {
        userAgentData?: { platform?: string };
      }
    ).userAgentData?.platform ||
    navigator.platform ||
    '';
  const combined = `${platform} ${ua}`.toLowerCase();

  if (/iphone|ipad|ipod|ios/.test(combined)) return 'iOS';
  if (/android/.test(combined)) return 'Android';
  if (/mac|darwin/.test(combined)) return 'macOS';
  if (/win/.test(combined)) return 'Windows';
  if (/linux|x11|cros/.test(combined)) return 'Linux';
  return null;
}

function formatShortSha256(hash?: string): string {
  if (!hash) return '—';
  const trimmed = hash.trim();
  if (trimmed.length <= 16) return trimmed;
  return `${trimmed.slice(0, 8)}…${trimmed.slice(-6)}`;
}

function resolveReleaseChannel(entry: ProductChangelogEntry): 'stable' | 'beta' {
  if (entry.channel === 'beta' || entry.channel === 'stable') {
    return entry.channel;
  }
  return /beta|alpha|rc|preview|dev/i.test(entry.version) ? 'beta' : 'stable';
}

/**
 * V Software Right Workspace Inspector & Fullscreen Datasheet Window:
 * - Authentic macOS Traffic-Light controls (Close, Minimize/Restore, Fullscreen)
 * - JetBrains Mono technical datasheet (Version · Size · OS · SHA-256 + Copy)
 * - Auto-detected OS primary download CTA + quiet secondary links for other OSes
 * - Vertical Changelog Timeline with Stable / Beta channel labels
 */
export function MacInspectorPanel({
  product,
  open,
  expanded,
  onToggleExpand,
  onClose,
}: MacInspectorPanelProps) {
  const navigate = useNavigate();
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const showToast = useToastStore((state) => state.showToast);
  const { user, isAdmin } = useAuth();
  const prefersReduced = useReducedMotion();
  const animatedPrice = useAnimatedCounter(product.price ?? 0);
  const [copiedHash, setCopiedHash] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const tagline = getProductTagline(product, lang);
  const description = getProductDescription(product, lang);

  // Reset copy feedback whenever the selected product changes
  useEffect(() => {
    setCopiedHash(false);
    setCheckoutOpen(false);
  }, [product.id]);

  const detectedOS = useMemo(() => detectClientOS(), []);
  const primaryOS: ProductPlatform = useMemo(() => {
    if (detectedOS && product.platforms.includes(detectedOS)) {
      return detectedOS;
    }
    return product.platforms[0] ?? 'macOS';
  }, [detectedOS, product.platforms]);

  const otherPlatforms = useMemo(
    () => product.platforms.filter((p) => p !== primaryOS),
    [product.platforms, primaryOS]
  );

  const triggerProtectedDownload = async (targetOS: ProductPlatform) => {
    if (product.source === 'cloud' && product.hasPackage) {
      if (downloading) return;
      setDownloading(true);
      try {
        await downloadProtectedSoftware(
          product.id,
          product.packageFileName || `${product.slug}`
        );
        showToast(
          lang === 'km'
            ? `កំពុងទាញយក ${product.name} v${product.version} (${targetOS})`
            : `Downloading ${product.name} v${product.version} for ${targetOS}`,
          'success'
        );
      } catch (err) {
        const code = err instanceof Error ? err.message : '';
        if (code === 'AUTH_REQUIRED') {
          showToast(
            lang === 'km'
              ? 'សូមចូលគណនីដើម្បីទាញយកកម្មវិធីនេះ។'
              : 'Sign in to download this application.',
            'info'
          );
          navigate('/login');
        } else if (code === 'PURCHASE_REQUIRED') {
          setCheckoutOpen(true);
        } else if (code === 'PACKAGE_NOT_FOUND') {
          showToast(
            lang === 'km'
              ? 'មិនទាន់មានឯកសារដំឡើងសម្រាប់កម្មវិធីនេះទេ។'
              : 'Installer package is not attached yet.',
            'info'
          );
        } else {
          showToast(
            lang === 'km'
              ? 'ទាញយកមិនបានជោគជ័យ។ សូមព្យាយាមម្ដងទៀត។'
              : 'Download failed. Please try again.',
            'info'
          );
        }
      } finally {
        setDownloading(false);
      }
      return;
    }

    const msg =
      lang === 'km'
        ? `កំពុងទាញយក ${product.name} v${product.version} (${targetOS})`
        : `Downloading ${product.name} v${product.version} for ${targetOS}`;
    showToast(msg, 'success');
  };

  const handleDownloadForOS = async (targetOS: ProductPlatform) => {
    // Free downloads, paid checkout, and protected cloud downloads require sign-in
    if (!user) {
      showToast(
        lang === 'km'
          ? 'សូមចូលគណនីដើម្បីបន្ត។'
          : 'Sign in to continue.',
        'info'
      );
      navigate('/login');
      return;
    }

    // Paid apps open KHQR / ABA PayWay checkout (or active License Key dialog) unless Admin
    if (!product.isFree && !isAdmin) {
      setCheckoutOpen(true);
      return;
    }

    await triggerProtectedDownload(targetOS);
  };

  const handleCopySha256 = async () => {
    if (!product.sha256) return;
    try {
      await navigator.clipboard.writeText(product.sha256);
      setCopiedHash(true);
      showToast(`${t.panel.sha256} · ${t.panel.copied}`, 'info');
      window.setTimeout(() => setCopiedHash(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const delayStyle = (step: number): CSSProperties => ({
    animationDelay: `${0.12 + step * 0.07}s`,
  });

  const primaryCtaLabel = product.isFree
    ? `${t.panel.downloadFor} ${primaryOS}`
    : `${t.panel.buyFor} ${primaryOS} · $${product.price}`;

  const panelEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

  return (
    <motion.aside
      layout={!prefersReduced && open}
      initial={false}
      animate={
        open
          ? { opacity: 1, x: 0, scale: 1 }
          : prefersReduced
            ? { opacity: 0, x: 0, scale: 1 }
            : { opacity: 0, x: 48, scale: 0.96 }
      }
      transition={
        prefersReduced
          ? { duration: 0.01 }
          : {
              duration: 0.38,
              ease: panelEase,
              layout: { duration: 0.42, ease: panelEase },
            }
      }
      style={{ borderRadius: 24 }}
      aria-label={`${product.name} details panel`}
      aria-hidden={!open}
      className={`softly-panel studio-glass-elevated flex flex-col gap-4 rounded-3xl p-5 sm:p-6 ${
        open ? 'open' : ''
      } ${expanded ? 'expanded' : ''}`}
    >
      {/* Top Bar: Authentic macOS Traffic Light Buttons */}
      <div className="flex items-center justify-between">
        <div className="group flex items-center gap-2">
          {/* Red Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            title={t.panel.close}
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#E0443E]/80 bg-[#FF5F56] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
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
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#DEA123]/80 bg-[#FFBD2E] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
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
            className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#1AAB29]/80 bg-[#27C93F] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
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

        <span className="font-mono text-[10px] font-medium text-[color:var(--mut)] tabular-nums">
          v{product.version}
        </span>
      </div>

      {/* Main Content Area: Compact Right Panel vs Expanded Fullscreen View */}
      {!expanded ? (
        /* COMPACT RIGHT PANEL MODE */
        <div key={product.id} className="flex min-h-0 flex-1 flex-col gap-3.5">
          {/* App Header Row */}
          <div className="rise flex items-center gap-3.5" style={delayStyle(0)}>
            {isUploadedAssetUrl(product.icon) ? (
              <div
                className="relative h-14 w-14 flex-none overflow-hidden rounded-[22%] border border-[color:var(--line)]"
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
                className="relative grid h-14 w-14 flex-none place-items-center overflow-hidden rounded-[22%] border border-white/15"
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
              <div className="truncate text-lg font-bold text-[color:var(--tx)]">
                {product.name}
              </div>
              <div className="truncate text-xs text-[color:var(--mut)]">
                {tagline}
              </div>
            </div>
          </div>

          {/* Unboxed Feature Metadata */}
          <div
            className="rise flex flex-wrap items-center gap-2 border-y border-[color:var(--line)] py-2 text-xs font-semibold text-[color:var(--tx)]"
            style={delayStyle(1)}
          >
            {product.features.map((feat, idx) => (
              <span key={feat} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[color:var(--accent)]/75">
                    ·
                  </span>
                )}
                <span>{feat}</span>
              </span>
            ))}
          </div>

          {/* Short Description */}
          <p
            className="rise line-clamp-3 text-[13px] leading-relaxed text-[color:var(--mut)]"
            style={delayStyle(2)}
          >
            {description}
          </p>

          {/* Mono Technical Datasheet Block (Version · Size · OS · SHA-256 + Copy) */}
          <div
            className="rise mt-auto overflow-hidden rounded-2xl border border-[color:var(--line)] bg-white/65 dark:bg-white/[0.04]"
            style={delayStyle(3)}
          >
            <div className="grid grid-cols-3 divide-x divide-[color:var(--line)] py-2.5">
              <div className="px-2 text-center text-[10px] text-[color:var(--mut)]">
                {t.panel.version}
                <b className="mt-0.5 block truncate font-mono text-[13px] font-semibold text-[color:var(--tx)] tabular-nums">
                  v{product.version}
                </b>
              </div>
              <div className="px-2 text-center text-[10px] text-[color:var(--mut)]">
                {t.panel.size}
                <b className="mt-0.5 block truncate font-mono text-[13px] font-semibold text-[color:var(--tx)] tabular-nums">
                  {product.fileSize ?? '180 MB'}
                </b>
              </div>
              <div className="px-2 text-center text-[10px] text-[color:var(--mut)]">
                {t.panel.price}
                <b className="mt-0.5 block truncate font-mono text-[13px] font-semibold text-[color:var(--tx)] tabular-nums">
                  {product.isFree ? (
                    t.panel.free
                  ) : (
                    <>
                      $<motion.span>{animatedPrice}</motion.span>
                    </>
                  )}
                </b>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[color:var(--line)] px-3 py-2 font-mono text-[11px]">
              <span className="text-[color:var(--mut)]">OS</span>
              <span className="truncate font-medium text-[color:var(--tx)]">
                {formatPlatforms(product.platforms)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[color:var(--line)] px-3 py-2 font-mono text-[11px]">
              <span className="inline-flex shrink-0 items-center gap-1 text-[color:var(--mut)]">
                <Hash className="h-3 w-3 text-[color:var(--bronze)]" aria-hidden="true" />
                <span>{t.panel.sha256}</span>
              </span>
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  title={product.sha256 || undefined}
                  className="truncate text-[color:var(--tx)]"
                >
                  {formatShortSha256(product.sha256)}
                </span>
                {product.sha256 && (
                  <button
                    type="button"
                    onClick={() => void handleCopySha256()}
                    aria-label={t.panel.copyHash}
                    title={t.panel.copyHash}
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[color:var(--mut)] transition hover:bg-black/[0.06] hover:text-[color:var(--tx)] dark:hover:bg-white/[0.1] cursor-pointer"
                  >
                    {copiedHash ? (
                      <Check
                        className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Primary OS-Auto Download CTA + Secondary Other-OS Links */}
          <div className="rise space-y-2" style={delayStyle(4)}>
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownloadForOS(primaryOS)}
              className="studio-btn-champagne flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold disabled:opacity-60 cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <PlatformVectorIcon platform={primaryOS} className="h-4 w-4 shrink-0" />
              )}
              <span className="truncate">{primaryCtaLabel}</span>
            </button>

            {otherPlatforms.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[color:var(--mut)]">
                <span>{t.panel.otherPlatforms}</span>
                {otherPlatforms.map((os, idx) => (
                  <span key={os} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() => void handleDownloadForOS(os)}
                      className="font-mono font-medium text-[color:var(--tx)] underline-offset-4 transition hover:text-[color:var(--bronze)] hover:underline disabled:opacity-60 cursor-pointer"
                    >
                      {os}
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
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
                  <span className="font-mono text-xs font-semibold text-[color:var(--bronze)] tabular-nums">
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
                        <span aria-hidden="true" className="text-[color:var(--accent)]/75">
                          ·
                        </span>
                      )}
                      <span>{feat}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Auto-OS Download Module */}
            <div className="flex flex-col items-start gap-2 md:items-end">
              <button
                type="button"
                disabled={downloading}
                onClick={() => void handleDownloadForOS(primaryOS)}
                className="studio-btn-champagne inline-flex min-w-[220px] items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold disabled:opacity-60 cursor-pointer"
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{primaryCtaLabel}</span>
              </button>

              {otherPlatforms.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[color:var(--mut)]">
                  <span>{t.panel.otherPlatforms}</span>
                  {otherPlatforms.map((os, idx) => (
                    <span key={os} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <button
                        type="button"
                        disabled={downloading}
                        onClick={() => void handleDownloadForOS(os)}
                        className="font-mono font-medium text-[color:var(--tx)] underline-offset-4 transition hover:text-[color:var(--bronze)] hover:underline disabled:opacity-60 cursor-pointer"
                      >
                        {os}
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Precision Mono Technical Datasheet Strip */}
          <div className="grid grid-cols-2 divide-y divide-[color:var(--line)] overflow-hidden rounded-2xl border border-[color:var(--line)] bg-white/60 sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:bg-white/[0.04]">
            <div className="px-4 py-3">
              <span className="block text-[11px] text-[color:var(--mut)]">
                {t.panel.version}
              </span>
              <b className="mt-0.5 block font-mono text-sm font-semibold text-[color:var(--tx)] tabular-nums">
                v{product.version}
              </b>
            </div>

            <div className="px-4 py-3">
              <span className="block text-[11px] text-[color:var(--mut)]">
                {t.panel.size}
              </span>
              <b className="mt-0.5 block font-mono text-sm font-semibold text-[color:var(--tx)] tabular-nums">
                {product.fileSize ?? '180 MB'}
              </b>
            </div>

            <div className="px-4 py-3">
              <span className="block text-[11px] text-[color:var(--mut)]">
                OS
              </span>
              <b className="mt-0.5 block truncate font-mono text-sm font-semibold text-[color:var(--tx)]">
                {formatPlatforms(product.platforms)}
              </b>
            </div>

            <div className="px-4 py-3">
              <span className="block text-[11px] text-[color:var(--mut)]">
                {t.panel.sha256}
              </span>
              <div className="mt-0.5 flex items-center justify-between gap-1.5">
                <b
                  title={product.sha256 || undefined}
                  className="truncate font-mono text-xs font-semibold text-[color:var(--tx)]"
                >
                  {formatShortSha256(product.sha256)}
                </b>
                {product.sha256 && (
                  <button
                    type="button"
                    onClick={() => void handleCopySha256()}
                    aria-label={t.panel.copyHash}
                    title={t.panel.copyHash}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[color:var(--mut)] transition hover:bg-black/[0.06] hover:text-[color:var(--tx)] dark:hover:bg-white/[0.1] cursor-pointer"
                  >
                    {copiedHash ? (
                      <Check
                        className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Two-Column Full Details Body */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 Columns: Overview & Application Window Previews */}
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

            {/* Right 5 Columns: System Requirements & Vertical Changelog Timeline */}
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

                  {/* Vertical Release Timeline */}
                  <ol className="relative mt-4 space-y-5 pl-5 before:absolute before:bottom-1.5 before:left-[5px] before:top-1.5 before:w-px before:bg-[color:var(--line)]">
                    {product.changelog.map((entry, idx) => {
                      const channel = resolveReleaseChannel(entry);
                      const isLatest = idx === 0;
                      return (
                        <li key={`${entry.version}-${idx}`} className="relative">
                          {/* Timeline Node Marker */}
                          <span
                            aria-hidden="true"
                            className={`absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full border ${
                              isLatest
                                ? 'border-[color:var(--bronze)] bg-[color:var(--bronze)]'
                                : 'border-[color:var(--line)] bg-[color:var(--bg)]'
                            }`}
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[color:var(--tx)] tabular-nums sm:text-sm">
                                v{entry.version}
                              </span>
                              <span
                                className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                                  channel === 'beta'
                                    ? 'text-[color:var(--bronze)]'
                                    : 'text-emerald-700 dark:text-emerald-400'
                                }`}
                              >
                                {channel === 'beta'
                                  ? t.panel.beta
                                  : t.panel.stable}
                              </span>
                            </div>

                            <span className="font-mono text-[11px] text-[color:var(--mut)] tabular-nums">
                              {entry.date}
                            </span>
                          </div>

                          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[color:var(--mut)] sm:text-[13px]">
                            {entry.changes.map((line) => (
                              <li key={line} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[color:var(--mut)]/60"
                                />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <Suspense fallback={null}>
          <CheckoutModal
            open={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            product={product}
            onVerifiedDownload={() => void triggerProtectedDownload(primaryOS)}
          />
        </Suspense>
      )}
    </motion.aside>
  );
}
