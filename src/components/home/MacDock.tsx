import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { Product } from '../../types/product';
import { ProductAppGlyph } from '../products/ProductAppIcon';
import { isUploadedAssetUrl } from '../../lib/softwareValidation';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { useAuth } from '../../context/AuthContext';

interface MacDockProps {
  products: Product[];
  activeIndex: number | null;
  open?: boolean;
  workspaceLabel?: string;
  onHoverIndex: (index: number | null) => void;
  onPickIndex: (index: number) => void;
}


const ICON_RGB_BY_ID: Record<string, string> = {
  // Desktop Apps — Clear Tinted Crystal RGB Hues
  codelab: '96, 132, 255',
  cleaner: '52, 210, 228',
  'kh-office-editor': '72, 162, 255',
  photopro: '240, 108, 186',
  beatmaker: '248, 182, 84',
  videocut: '168, 118, 255',
  shield: '164, 198, 96',
  'softly-core': '196, 162, 246',
  // Mobile Apps — Clear Tinted Crystal RGB Hues
  snapcam: '244, 112, 168',
  khmernote: '246, 194, 102',
  paytrack: '64, 214, 178',
  fitpulse: '248, 118, 150',
  learnkh: '180, 148, 248',
  skycast: '80, 182, 255',
  safevault: '178, 132, 255',
};

const FALLBACK_RGB_CYCLE: string[] = [
  ICON_RGB_BY_ID.codelab,
  ICON_RGB_BY_ID.cleaner,
  ICON_RGB_BY_ID['kh-office-editor'],
  ICON_RGB_BY_ID.beatmaker,
  ICON_RGB_BY_ID['softly-core'],
  ICON_RGB_BY_ID.videocut,
  ICON_RGB_BY_ID.shield,
  ICON_RGB_BY_ID.photopro,
];

const ICON_INK_BY_ID: Record<string, string> = {
  // Desktop Apps — Deep Saturated Jewel Ink for Light Mode Crystal Tiles
  codelab: '#2942A8',
  cleaner: '#0E6B7B',
  'kh-office-editor': '#1E56A0',
  photopro: '#A6286C',
  beatmaker: '#B86A14',
  videocut: '#5B32A8',
  shield: '#3E6919',
  'softly-core': '#5A3D94',
  // Mobile Apps — Deep Saturated Jewel Ink for Light Mode Crystal Tiles
  snapcam: '#A8265E',
  khmernote: '#A66C14',
  paytrack: '#0F6F58',
  fitpulse: '#AE244B',
  learnkh: '#543AA8',
  skycast: '#1B5EA6',
  safevault: '#5E38A6',
};

const FALLBACK_INK_CYCLE: string[] = [
  ICON_INK_BY_ID.codelab,
  ICON_INK_BY_ID.cleaner,
  ICON_INK_BY_ID['kh-office-editor'],
  ICON_INK_BY_ID.beatmaker,
  ICON_INK_BY_ID['softly-core'],
  ICON_INK_BY_ID.videocut,
  ICON_INK_BY_ID.shield,
  ICON_INK_BY_ID.photopro,
];

function getDockIconRgb(iconId: string, index: number): string {
  return (
    ICON_RGB_BY_ID[iconId] ??
    FALLBACK_RGB_CYCLE[index % FALLBACK_RGB_CYCLE.length]
  );
}

function getDockIconInk(iconId: string, index: number): string {
  return (
    ICON_INK_BY_ID[iconId] ??
    FALLBACK_INK_CYCLE[index % FALLBACK_INK_CYCLE.length]
  );
}

/**
 * V Software 3D Perspective Crystal Glass Shelf Dock:
 * - Wide low-profile single-plane trapezoid glass slab (`perspective(680px) rotateX(42deg)`)
 *   with a dedicated 5.5px specular beveled front edge lip and single `backdrop-filter` layer.
 * - Vibrant translucent jewel-glass upright squircles casting flattened colored reflections onto the glass deck.
 * - Continuous 60fps rAF spring magnification & lateral displacement while labels stay crisp and upright.
 * - Bottom-left workspace counter pill and bottom-right circular `+` button tucked neatly into the side wings.
 */
export function MacDock({
  products,
  activeIndex,
  open = false,
  workspaceLabel,
  onHoverIndex,
  onPickIndex,
}: MacDockProps) {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  const dockRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mouseXRef = useRef<number | null>(null);
  const scalesRef = useRef<number[]>(products.map(() => 1));
  const rafRef = useRef<number>(0);
  const [bouncedIndex, setBouncedIndex] = useState<number | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);

  useEffect(() => {
    scalesRef.current = products.map((_, i) => scalesRef.current[i] ?? 1);
  }, [products]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const runPhysicsLoop = () => {
    if (rafRef.current) return;

    const step = () => {
      const row = rowRef.current;
      const items = itemRefs.current;
      if (!row || !items[0]) {
        rafRef.current = 0;
        return;
      }

      const w0 = items[0].offsetWidth;
      const gap = items[1] ? items[1].offsetLeft - items[0].offsetLeft - w0 : 8;
      const rowLeft = row.getBoundingClientRect().left + row.clientLeft;
      const count = products.length;
      let busy = false;

      products.forEach((_, i) => {
        const el = items[i];
        if (!el) return;
        const target =
          mouseXRef.current == null
            ? 1
            : 1 +
              0.38 *
                Math.pow(
                  Math.max(
                    0,
                    1 -
                      Math.abs(
                        mouseXRef.current -
                          (rowLeft + el.offsetLeft + w0 / 2)
                      ) /
                        (w0 * 2.15)
                  ),
                  2
                );
        const current = scalesRef.current[i] ?? 1;
        const nextVal = current + (target - current) * 0.24;
        scalesRef.current[i] = nextVal;
        if (Math.abs(target - nextVal) > 0.003) {
          busy = true;
        }
      });

      const effectiveWidth = (s: number) => w0 * (1 + (s - 1) * 0.42);
      const totalWidth =
        scalesRef.current.reduce((acc, s) => acc + effectiveWidth(s), 0) +
        gap * Math.max(0, count - 1);
      const baseWidth = count * w0 + gap * Math.max(0, count - 1);
      let cursorX = items[0].offsetLeft - (totalWidth - baseWidth) / 2;

      products.forEach((_, i) => {
        const el = items[i];
        if (!el) return;
        const s = scalesRef.current[i] ?? 1;
        const scaledW = effectiveWidth(s);
        const offsetX = cursorX + scaledW / 2 - (el.offsetLeft + w0 / 2);
        el.style.setProperty('--s', s.toFixed(3));
        el.style.setProperty('--x', `${offsetX.toFixed(1)}px`);
        cursorX += scaledW + gap;
      });

      rafRef.current =
        busy || mouseXRef.current != null ? requestAnimationFrame(step) : 0;
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') {
      mouseXRef.current = e.clientX;
      runPhysicsLoop();

      if (dockRef.current && sheenRef.current) {
        const rect = dockRef.current.getBoundingClientRect();
        const relX = e.clientX - rect.left;
        sheenRef.current.style.opacity = '1';
        sheenRef.current.style.transform = `translate3d(${relX - 130}px, 0, 0)`;
      }
    }
  };

  const handlePointerLeave = () => {
    mouseXRef.current = null;
    setHoveredSlot(null);
    runPhysicsLoop();
    onHoverIndex(null);
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  const handleIconClick = (index: number) => {
    setBouncedIndex(index);
    onPickIndex(index);
    window.setTimeout(() => {
      setBouncedIndex((prev) => (prev === index ? null : prev));
    }, 460);
  };

  const resolvedLabel = workspaceLabel ?? t.stage.dockDesktopLabel;
  const compactCountSuffix = lang === 'km' ? 'កម្មវិធី' : 'APPS';
  const quickActionRoute = isAdmin ? '/manage' : '/products';
  const quickActionLabel = isAdmin
    ? t.stage.dockManageAction
    : t.stage.dockCatalogAction;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(34px+env(safe-area-inset-bottom,0px))] z-20 flex justify-center px-3 transition-[padding] duration-[800ms] ease-[cubic-bezier(.2,.9,.3,1)] ${
        open ? 'md:pr-[396px]' : ''
      }`}
    >
      <nav
        ref={dockRef}
        aria-label="Applications dock"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`pointer-events-auto relative flex max-w-full items-end justify-center pb-3 pt-1 transition-[padding] duration-500 ${
          open
            ? 'px-3 sm:px-[82px] md:px-[86px]'
            : 'px-3 sm:px-[86px] md:px-[90px]'
        }`}
      >
        {/* 1. UNIFIED TRANSLUCENT CRYSTAL GLASS DECK PLANE (Single backdrop-filter layer + seamless rounded bottom lip) */}
        <div aria-hidden="true" className="dock-shelf-plane">
          {/* Clipped Cursor-Following Liquid Specular Sheen inside the Tilted Glass Surface */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div
              ref={sheenRef}
              className="absolute inset-y-0 left-0 w-[260px] opacity-0 transition-opacity duration-300 [background:radial-gradient(ellipse_at_50%_50%,rgba(255,255,255,0.88)_0%,rgba(218,194,154,0.18)_46%,transparent_74%)] dark:[background:radial-gradient(ellipse_at_50%_50%,rgba(220,228,255,0.26)_0%,rgba(255,232,188,0.14)_46%,transparent_74%)]"
            />
          </div>
        </div>

        {/* BOTTOM-LEFT WING: Compact Counter Badge (Aligned on Same Horizontal Baseline as App Labels) */}
        <span
          title={resolvedLabel}
          aria-label={`${resolvedLabel}: ${products.length}`}
          className="pointer-events-none absolute bottom-[14px] left-4 z-10 hidden h-[26px] items-center gap-1 rounded-full border border-black/[0.08] bg-black/[0.035] px-2 text-[10px] font-semibold leading-none text-[color:var(--mut)] select-none dark:border-white/[0.12] dark:bg-white/[0.05] sm:inline-flex"
        >
          <span className="font-num text-[color:var(--tx)]/85">
            {products.length}
          </span>
          <span>{compactCountSuffix}</span>
        </span>

        {/* 2. UPRIGHT SEATED TRANSPARENT GLASS ICONS ROW */}
        <div
          ref={rowRef}
          className="relative z-10 -mt-4 flex max-w-[calc(100vw-32px)] items-end gap-1 max-md:mt-0 max-md:overflow-x-auto max-md:px-1 max-md:pt-4 sm:gap-1.5 md:overflow-visible"
        >
          {products.map((app, i) => {
            const isUploaded = isUploadedAssetUrl(app.icon);
            const isActive = activeIndex === i;
            const isHovered = hoveredSlot === i;
            const iconRgb = getDockIconRgb(app.icon, i);
            const iconInk = getDockIconInk(app.icon, i);
            const iconCssVars = {
              '--icon-rgb': iconRgb,
              '--icon-ink': iconInk,
            } as CSSProperties;
            return (
              <div
                key={app.id}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                className="di"
                style={{ animationDelay: `${0.1 + i * 0.045}s` }}
              >
                {/* Upright Physics Magnification Container */}
                <div className="ico-physics relative">
                  {/* Active Spotlight Elevation & Click Bounce Wrapper */}
                  <div
                    className={`relative h-full w-full transition-transform duration-300 ease-out ${
                      isActive ? '-translate-y-1.5 scale-110' : ''
                    } ${bouncedIndex === i ? 'bump' : ''}`}
                  >
                    {/* True Transparent Clear Tinted-Glass Squircle Tile */}
                    <button
                      type="button"
                      aria-label={app.name}
                      aria-pressed={isActive}
                      style={iconCssVars}
                      onPointerEnter={(e) => {
                        setHoveredSlot(i);
                        if (e.pointerType === 'mouse') onHoverIndex(i);
                      }}
                      onPointerLeave={() => {
                        setHoveredSlot((prev) => (prev === i ? null : prev));
                      }}
                      onFocus={() => {
                        setHoveredSlot(i);
                      }}
                      onBlur={() => {
                        setHoveredSlot((prev) => (prev === i ? null : prev));
                      }}
                      onClick={() => handleIconClick(i)}
                      className={`ico relative overflow-hidden ${
                        isUploaded ? 'ico-uploaded' : 'ico-clear-glass'
                      } ${isActive ? 'is-active' : ''}`}
                    >
                      {/* Subtle Diagonal Top-Left Glass Reflection Sheen */}
                      {!isUploaded && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[inherit]"
                          style={{
                            background:
                              'linear-gradient(148deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 24%, transparent 42%)',
                          }}
                        />
                      )}
                      <ProductAppGlyph
                        iconId={app.icon}
                        className="relative h-[58%] w-[58%] drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
                      />
                    </button>
                  </div>
                </div>

                {/* Whisper-Soft Surface Reflection onto the Crystal Glass Deck */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none mt-1 h-2.5 w-9 rounded-full blur-sm transition-opacity duration-300 ${
                    isActive || isHovered ? 'opacity-[0.30]' : 'opacity-[0.14]'
                  }`}
                  style={{
                    transform: 'scaleY(0.5)',
                    background: `radial-gradient(ellipse at center, rgba(${iconRgb}, 0.72) 0%, transparent 78%)`,
                  }}
                />

                {/* 3. Crisp Always-Visible Micro-Label (Khmer Unicode letter-spacing: 0 safe) */}
                <span
                  className={`mt-0.5 block max-w-[66px] truncate py-[1px] text-center text-[11px] font-medium leading-[1.4] transition-colors duration-200 select-none ${
                    isActive || isHovered
                      ? 'text-[#1A1815] dark:text-[#FFFFFF]'
                      : 'text-[#5C554C]/85 dark:text-[#C4C4D8]/75'
                  }`}
                >
                  {app.name}
                </span>

                {/* Subtle Champagne-Gold Active Dot Centered Below Label */}
                <i
                  aria-hidden="true"
                  className={`mt-0.5 block h-[4px] w-[4px] rounded-full transition-all duration-300 ${
                    isActive
                      ? 'scale-100 bg-[#C78F36] opacity-100 shadow-[0_0_6px_rgba(255,224,158,0.65)] dark:bg-[#FFE09E] dark:shadow-[0_0_6px_rgba(255,224,158,0.72)]'
                      : 'scale-0 bg-transparent opacity-0'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* BOTTOM-RIGHT WING: Minimal Circular Glass `+` Quick Action (Balanced Spacing & Same Baseline as Labels) */}
        <button
          type="button"
          onClick={() => navigate(quickActionRoute)}
          aria-label={quickActionLabel}
          title={quickActionLabel}
          className="absolute bottom-[14px] right-[32px] z-10 hidden h-[26px] w-[26px] items-center justify-center rounded-full border border-black/[0.1] bg-black/[0.04] text-[color:var(--mut)] transition-all duration-200 hover:scale-105 hover:border-black/[0.18] hover:bg-black/[0.08] hover:text-[color:var(--tx)] active:scale-95 dark:border-white/[0.16] dark:bg-white/[0.07] dark:hover:border-white/[0.28] dark:hover:bg-white/[0.15] sm:inline-flex"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
