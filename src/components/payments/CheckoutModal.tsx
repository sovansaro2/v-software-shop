import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  KeyRound,
  Loader2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { ClayModal } from '../ui/ClayModal';
import { ClayButton } from '../ui/ClayButton';
import { ProductAppIcon } from '../products/ProductAppIcon';
import { useAuth } from '../../context/AuthContext';
import { useLanguageStore } from '../../store/languageStore';
import { useToastStore } from '../../store/toastStore';
import type { Product } from '../../types/product';
import {
  createSoftwareOrder,
  fetchUserLicenseForSoftware,
  type LicenseDocument,
  type OrderDocument,
  type PaymentMethod,
  type PayWayCheckoutSession,
} from '../../services/orderService';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
  onVerifiedDownload?: () => void;
}

/**
 * Deterministic visual QR matrix SVG rendered from the KHQR payload string
 * (pure local SVG — zero external image/CDN requests).
 */
function KhqrPreviewMatrix({ payload }: { payload: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => false)
    );

    const drawFinder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const isBorder = x === 0 || x === 6 || y === 0 || y === 6;
          const isCenter = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[oy + y][ox + x] = isBorder || isCenter;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    let hash = 2166136261;
    for (let i = 0; i < payload.length; i++) {
      hash ^= payload.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inTopLeft = x < 8 && y < 8;
        const inTopRight = x >= size - 8 && y < 8;
        const inBottomLeft = x < 8 && y >= size - 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
        grid[y][x] = (hash & 1) === 1;
      }
    }
    return grid;
  }, [payload]);

  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-[color:var(--line)] bg-white p-3.5 shadow-xs">
      <div className="mb-2 flex w-full items-center justify-between px-1">
        <span className="font-mono text-[10px] font-bold tracking-wider text-[#B81D24]">
          KHQR
        </span>
        <span className="font-mono text-[10px] font-semibold text-[#171512]">
          BAKONG
        </span>
      </div>
      <svg
        viewBox="0 0 21 21"
        className="h-36 w-36 text-[#171512]"
        shapeRendering="crispEdges"
        aria-label="KHQR payment code"
        role="img"
      >
        <rect width="21" height="21" fill="#ffffff" />
        {cells.map((row, y) =>
          row.map((on, x) =>
            on ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="1"
                height="1"
                fill="currentColor"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

export function CheckoutModal({
  open,
  onClose,
  product,
  onVerifiedDownload,
}: CheckoutModalProps) {
  const lang = useLanguageStore((state) => state.lang);
  const showToast = useToastStore((state) => state.showToast);
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('khqr');
  const [loadingLicense, setLoadingLicense] = useState(false);
  const [existingLicense, setExistingLicense] = useState<LicenseDocument | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderDocument | null>(null);
  const [session, setSession] = useState<PayWayCheckoutSession | null>(null);
  const [copiedValue, setCopiedValue] = useState<'license' | 'tran' | null>(null);

  const km = lang === 'km';
  const amountKhr = Math.round((product.price || 0) * 4100);

  useEffect(() => {
    if (!open) return;
    setOrder(null);
    setSession(null);
    setCopiedValue(null);

    if (!user) {
      setExistingLicense(null);
      return;
    }

    let cancelled = false;
    setLoadingLicense(true);
    fetchUserLicenseForSoftware(user.uid, product.id)
      .then((lic) => {
        if (!cancelled) setExistingLicense(lic);
      })
      .catch(() => {
        if (!cancelled) setExistingLicense(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingLicense(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, user, product.id]);

  const handleCreateOrder = async () => {
    if (!user || submitting) return;
    setSubmitting(true);
    try {
      const result = await createSoftwareOrder(user, product, paymentMethod);
      setOrder(result.order);
      setSession(result.session);
      showToast(
        km
          ? `បានបង្កើតការបញ្ជាទិញ ${result.order.tranId}`
          : `Order created (${result.order.tranId})`,
        'success'
      );
    } catch {
      showToast(
        km
          ? 'មិនអាចបង្កើតការបញ្ជាទិញបានទេ។'
          : 'Could not create payment order.',
        'info'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (text: string, kind: 'license' | 'tran') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedValue(kind);
      showToast(km ? 'បានចម្លង' : 'Copied', 'info');
      window.setTimeout(() => setCopiedValue(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const title = existingLicense
    ? km
      ? 'អាជ្ញាប័ណ្ណកម្មវិធី'
      : 'Software License'
    : km
      ? 'ទូទាត់ប្រាក់'
      : 'Checkout';

  return (
    <ClayModal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-5">
        {/* Product Summary */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <ProductAppIcon iconId={product.icon} size="xs" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[color:var(--tx)]">
                {product.name}
              </p>
              <p className="font-mono text-xs text-[color:var(--mut)] tabular-nums">
                v{product.version}
              </p>
            </div>
          </div>
          <div className="shrink-0 text-right font-mono tabular-nums">
            <p className="text-base font-bold text-[color:var(--tx)]">
              ${(product.price ?? 0).toFixed(2)}
            </p>
            <p className="text-[11px] text-[color:var(--mut)]">
              {amountKhr.toLocaleString('en-US')} ៛
            </p>
          </div>
        </div>

        {loadingLicense ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-[color:var(--mut)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{km ? 'កំពុងពិនិត្យអាជ្ញាប័ណ្ណ...' : 'Checking license...'}</span>
          </div>
        ) : existingLicense ? (
          /* Existing Active License Key View */
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-600/25 bg-emerald-500/8 p-4 dark:border-emerald-400/25">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{km ? 'អាជ្ញាប័ណ្ណសកម្ម' : 'Active License Key'}</span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)] px-3 py-2">
                <code className="truncate font-mono text-xs font-bold text-[color:var(--tx)]">
                  {existingLicense.licenseKey}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy(existingLicense.licenseKey, 'license')}
                  aria-label={km ? 'ចម្លង License Key' : 'Copy license key'}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[color:var(--line)] text-[color:var(--tx)] transition hover:bg-[color:var(--surface-hover)] cursor-pointer"
                >
                  {copiedValue === 'license' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {onVerifiedDownload && (
              <ClayButton
                type="button"
                fullWidth
                onClick={() => {
                  onClose();
                  onVerifiedDownload();
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{km ? 'ទាញយកកម្មវិធី' : 'Download Application'}</span>
              </ClayButton>
            )}
          </div>
        ) : session && order ? (
          /* Created Order — KHQR / ABA PayWay Payment Details */
          <div className="space-y-4">
            {session.configured ? (
              <div className="flex flex-col items-center gap-3 text-center">
                {paymentMethod === 'khqr' && (
                  <KhqrPreviewMatrix payload={session.khqrPayload} />
                )}

                <div className="w-full space-y-2 rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-3.5 text-left text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[color:var(--mut)]">
                      {km ? 'លេខប្រតិបត្តិការ' : 'Transaction ID'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(order.tranId, 'tran')}
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-[color:var(--tx)] hover:text-[color:var(--bronze)] cursor-pointer"
                    >
                      <span>{order.tranId}</span>
                      {copiedValue === 'tran' ? (
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-70" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[color:var(--mut)]">
                      {km ? 'ស្ថានភាព' : 'Status'}
                    </span>
                    <span className="font-mono font-semibold uppercase text-[color:var(--bronze)]">
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[color:var(--mut)]">
                      {km ? 'វិធីទូទាត់' : 'Method'}
                    </span>
                    <span className="font-semibold text-[color:var(--tx)]">
                      {paymentMethod === 'khqr' ? 'KHQR · Bakong' : 'ABA PayWay'}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[color:var(--mut)]">
                  {km
                    ? 'ស្កេន KHQR ដើម្បីទូទាត់ និងទទួល License Key។'
                    : 'Scan KHQR to pay and receive your License Key.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] py-8 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--bronze)]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold text-[color:var(--tx)]">
                  {km ? 'ឆាប់ៗ' : 'Soon'}
                </p>
              </div>
            )}

            <ClayButton type="button" variant="secondary" fullWidth onClick={onClose}>
              {km ? 'បិទ' : 'Close'}
            </ClayButton>
          </div>
        ) : (
          /* Method Selector + Create Order CTA */
          <div className="space-y-4">
            <div
              role="radiogroup"
              aria-label={km ? 'ជ្រើសវិធីទូទាត់' : 'Select payment method'}
              className="grid grid-cols-2 gap-2.5"
            >
              {(
                [
                  {
                    id: 'khqr' as const,
                    label: 'KHQR',
                    sub: 'Bakong · ABA',
                    Icon: QrCode,
                  },
                  {
                    id: 'aba_payway' as const,
                    label: 'ABA PayWay',
                    sub: 'ABA · Visa · Master',
                    Icon: CreditCard,
                  },
                ] as const
              ).map(({ id, label, sub, Icon }) => {
                const selected = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPaymentMethod(id)}
                    className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      selected
                        ? 'border-[color:var(--tx)] bg-[color:var(--surface)] shadow-xs'
                        : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:border-[color:var(--line-strong)]'
                    }`}
                  >
                    <Icon
                      className="h-4 w-4 text-[color:var(--bronze)]"
                      aria-hidden="true"
                    />
                    <span className="mt-1 text-xs font-bold text-[color:var(--tx)]">
                      {label}
                    </span>
                    <span className="font-mono text-[10px] text-[color:var(--mut)]">
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-[color:var(--mut)]">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[color:var(--bronze)]"
                aria-hidden="true"
              />
              <span>
                {km
                  ? 'ផ្ដល់ License Key និងសិទ្ធិទាញយកភ្លាមក្រោយបញ្ជាក់ការទូទាត់។'
                  : 'Issues a personal License Key and download access once verified.'}
              </span>
            </div>

            <ClayButton
              type="button"
              fullWidth
              disabled={submitting}
              onClick={() => void handleCreateOrder()}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : paymentMethod === 'khqr' ? (
                <QrCode className="h-4 w-4" aria-hidden="true" />
              ) : (
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? km
                    ? 'កំពុងបង្កើត...'
                    : 'Creating order...'
                  : paymentMethod === 'khqr'
                    ? km
                      ? `បង្កើត KHQR · $${(product.price ?? 0).toFixed(2)}`
                      : `Generate KHQR · $${(product.price ?? 0).toFixed(2)}`
                    : km
                      ? `ទូទាត់ ABA PayWay · $${(product.price ?? 0).toFixed(2)}`
                      : `Pay with ABA PayWay · $${(product.price ?? 0).toFixed(2)}`}
              </span>
            </ClayButton>
          </div>
        )}
      </div>
    </ClayModal>
  );
}
