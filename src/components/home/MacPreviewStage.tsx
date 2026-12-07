import {
  useRef,
  type PointerEvent,
  type TouchEvent,
  type WheelEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../../types/product';
import {
  IDLE_STAGE_THEME,
  getGradient,
  getProductTagline,
  type StageIdleTheme,
} from '../../data/products';
import { ProductAppGlyph } from '../products/ProductAppIcon';
import { GalaxyOrbitStage } from './GalaxyOrbitCanvas';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { formatPlatforms } from '../../utils/format';

interface MacPreviewStageProps {
  products: Product[];
  product: Product | null;
  shownKey: string;
  activeIndex?: number | null;
  selectedIndex?: number | null;
  totalCount?: number;
  open: boolean;
  swipeDirection: number;
  idleTheme?: StageIdleTheme;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  onSelectIndex?: (index: number) => void;
  onHoverIndex?: (index: number | null) => void;
  onActivateStage?: () => void;
}

const ICON_HALF_DEPTH = 14;
const ICON_GLYPH_DEPTH = 18;

// 29 ultra-fine 0.92px Z slices (-12.88px .. +12.88px) for a seamless, non-striped solid brushed titanium-obsidian block
const ICON_DEPTH_SLICES = Array.from({ length: 29 }, (_, idx) => {
  const t = idx / 28; // 0 .. 1 from back to front
  const z = -12.88 + t * 25.76;
  const edgeProximity = Math.abs(t - 0.5) * 2; // 0 at center, 1 at outer front/back rim
  const isChamferLip = edgeProximity > 0.91;

  // Smooth continuous metallic luminance curve (no harsh Oreo stripes)
  const centerSheen = Math.cos((t - 0.5) * Math.PI); // smooth gentle arch across the machined sidewall
  const rTop = Math.round(52 + centerSheen * 26);
  const gTop = Math.round(48 + centerSheen * 22);
  const bTop = Math.round(62 + centerSheen * 28);

  const rMid = Math.round(32 + centerSheen * 16);
  const gMid = Math.round(30 + centerSheen * 14);
  const bMid = Math.round(44 + centerSheen * 22);

  const rBot = Math.round(20 + centerSheen * 10);
  const gBot = Math.round(18 + centerSheen * 9);
  const bBot = Math.round(24 + centerSheen * 12);

  const background = isChamferLip
    ? 'linear-gradient(155deg, rgba(246, 236, 218, 0.85) 0%, rgba(164, 134, 218, 0.45) 48%, rgba(214, 178, 132, 0.65) 100%)'
    : `linear-gradient(155deg, rgb(${rTop}, ${gTop}, ${bTop}) 0%, rgb(${rMid}, ${gMid}, ${bMid}) 52%, rgb(${rBot}, ${gBot}, ${bBot}) 100%)`;

  return { z, background };
});

const captionSlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir === 0 ? 0 : dir > 0 ? 28 : -28,
    y: 8,
    filter: 'blur(6px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    filter: 'blur(0px)',
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir === 0 ? 0 : dir > 0 ? -28 : 28,
    y: -6,
    filter: 'blur(6px)',
  }),
};

/**
 * V Software Kinetic Center Stage:
 * - True multi-layer 3D spinning obsidian core icon recessed inside the Galactic heart.
 * - 5 interactive application satellites orbiting continuously along the 3D tilted Galaxy ring.
 * - Horizontal Trackpad Swipe, discrete edge chevrons, unboxed product specs, and spring dots.
 */
export function MacPreviewStage({
  products,
  product,
  shownKey,
  activeIndex = null,
  selectedIndex = null,
  totalCount = 0,
  open,
  swipeDirection,
  idleTheme = IDLE_STAGE_THEME,
  onSwipeNext,
  onSwipePrev,
  onSelectIndex,
  onHoverIndex,
  onActivateStage,
}: MacPreviewStageProps) {
  const prefersReduced = useReducedMotion();
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const tiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Trackpad single-step horizontal gesture lock state
  const gestureLockedRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const lastAbsDeltaRef = useRef(0);
  const lastWheelTimeRef = useRef(0);
  const gestureUnlockTimerRef = useRef<number>(0);

  // Mobile / touchscreen horizontal gesture state
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const cur = product
    ? {
        name: product.name,
        tagline: getProductTagline(product, lang),
        icon: product.icon,
        colors: product.colors,
      }
    : {
        name: idleTheme.name,
        tagline: lang === 'en' ? idleTheme.taglineEn : idleTheme.tagline,
        icon: idleTheme.icon,
        colors: idleTheme.colors,
      };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    pointerTiltRef.current.x = x;
    pointerTiltRef.current.y = y;

    if (tiltRef.current) {
      tiltRef.current.style.transform = `translateZ(-115px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale3d(1.03, 1.03, 1.03)`;
    }
    if (glareRef.current) {
      const gx = 50 - x * 75;
      const gy = 38 - y * 75;
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255, 255, 255, 0.48) 0%, rgba(255, 253, 248, 0.14) 34%, transparent 66%)`;
    }
    if (glyphRef.current) {
      glyphRef.current.style.transform = `translate3d(${x * 8}px, ${y * 8}px, ${ICON_GLYPH_DEPTH}px)`;
    }
  };

  const handlePointerLeave = () => {
    pointerTiltRef.current.x = 0;
    pointerTiltRef.current.y = 0;

    if (tiltRef.current) {
      tiltRef.current.style.transform = 'translateZ(-115px)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
    if (glyphRef.current) {
      glyphRef.current.style.transform = `translate3d(0px, 0px, ${ICON_GLYPH_DEPTH}px)`;
    }
  };

  // Strictly HORIZONTAL Trackpad 2-finger swipe only (vertical scrolling up/down is ignored)
  const handleWheel = (e: WheelEvent<HTMLElement>) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);

    if (absX < 2 || absX <= absY * 1.2) {
      return;
    }

    const now = performance.now();
    const timeGap = now - lastWheelTimeRef.current;
    lastWheelTimeRef.current = now;

    window.clearTimeout(gestureUnlockTimerRef.current);
    gestureUnlockTimerRef.current = window.setTimeout(() => {
      gestureLockedRef.current = false;
      wheelAccumRef.current = 0;
      lastAbsDeltaRef.current = 0;
    }, 140);

    if (gestureLockedRef.current) {
      const isNewFlick =
        timeGap > 240 ||
        (absX > lastAbsDeltaRef.current * 1.9 && absX > 24);
      lastAbsDeltaRef.current = absX;

      if (!isNewFlick) {
        return;
      }
      gestureLockedRef.current = false;
      wheelAccumRef.current = 0;
    }

    lastAbsDeltaRef.current = absX;
    wheelAccumRef.current += e.deltaX;

    const triggerThreshold = 34;
    if (wheelAccumRef.current >= triggerThreshold) {
      gestureLockedRef.current = true;
      wheelAccumRef.current = 0;
      onSwipeNext();
    } else if (wheelAccumRef.current <= -triggerThreshold) {
      gestureLockedRef.current = true;
      wheelAccumRef.current = 0;
      onSwipePrev();
    }
  };

  // Touch screen horizontal swipe only
  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    const tTouch = e.touches[0];
    if (!tTouch) return;
    touchStartRef.current = { x: tTouch.clientX, y: tTouch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    const tTouch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !tTouch) return;

    const dx = tTouch.clientX - start.x;
    const dy = tTouch.clientY - start.y;

    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) {
        onSwipeNext();
      } else {
        onSwipePrev();
      }
    }
  };

  return (
    <main
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ perspective: '1250px' }}
      className={`absolute inset-x-0 bottom-[106px] top-[56px] z-[2] grid place-items-center transition-[padding] duration-[800ms] ease-[cubic-bezier(.2,.9,.3,1)] ${
        open ? 'md:pr-[396px] max-md:pb-[290px]' : ''
      }`}
    >
      {/* Subtle Minimalist Stage Edge Navigation Arrows (Desktop) */}
      {totalCount > 1 && (
        <>
          <button
            type="button"
            onClick={onSwipePrev}
            aria-label="Previous application"
            className="glass fixed left-5 top-1/2 z-[4] hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[color:var(--mut)] opacity-55 transition-all duration-200 hover:scale-105 hover:text-[color:var(--tx)] hover:opacity-100 active:scale-95 md:flex"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onSwipeNext}
            aria-label="Next application"
            className={`glass fixed top-1/2 z-[4] hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[color:var(--mut)] opacity-55 transition-all duration-300 hover:scale-105 hover:text-[color:var(--tx)] hover:opacity-100 active:scale-95 md:flex ${
              open ? 'right-[402px]' : 'right-5'
            }`}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      )}

      <div className="relative pt-8 text-center select-none">
        {/* Persistent 3D Spiral Galaxy + 5 Orbiting Apps Ring + Recessed Spinning 3D Center Core */}
        <div className="float relative mx-auto mb-[min(134px,18.5vw)] w-[min(134px,22vw)]">
          <GalaxyOrbitStage
            pointerRef={pointerTiltRef}
            seedKey={idleTheme.id}
            orbitProducts={products}
            activeIndex={activeIndex}
            selectedIndex={selectedIndex}
            onSelectOrbitIndex={onSelectIndex}
            onHoverOrbitIndex={onHoverIndex}
          >
              {/* Expanding Cosmic Harmonic Pulse Wave triggered on every app change */}
              {!prefersReduced && (
                <div
                  key={`pulse-${shownKey}`}
                  className="stage-pulse-ring"
                  style={{ inset: '-28%' }}
                />
              )}

              {/* Subtle Rotating Cosmic Accretion Rim embracing the obsidian icon bezel */}
              <div
                aria-hidden="true"
                className="orbital-spin pointer-events-none absolute -inset-3 rounded-full opacity-45 blur-xl"
                style={{
                  animationDuration: '16s',
                  background:
                    'conic-gradient(from 0deg, rgba(234, 154, 56, 0.4), rgba(206, 72, 158, 0.32), rgba(124, 68, 235, 0.36), rgba(38, 138, 236, 0.32), rgba(234, 154, 56, 0.4))',
                }}
              />

              {/* Clickable 3D Perspective Turntable App Squircle (recessed -115px deep inside the Galaxy core) */}
              <div className="h-full w-full" style={{ perspective: '820px' }}>
                <div
                  ref={tiltRef}
                  role="button"
                  tabIndex={0}
                  aria-label={product ? `Inspect ${product.name}` : `Explore ${cur.name}`}
                  onClick={() => onActivateStage?.()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onActivateStage?.();
                    }
                  }}
                  className="group relative h-full w-full cursor-pointer transition-transform duration-200 ease-out active:scale-[0.97]"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: 'translateZ(-115px)',
                  }}
                >
                  <div
                    className={`relative h-full w-full ${
                      prefersReduced ? '' : 'icon-turntable-spin'
                    }`}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Solid 28px Machined 3D Rim Depth Slices (gap-free at 90° / 270°) */}
                    {ICON_DEPTH_SLICES.map((slice) => (
                      <div
                        key={slice.z}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[25%]"
                        style={{
                          transform: `translateZ(${slice.z}px)`,
                          background: slice.background,
                        }}
                      />
                    ))}

                    {/* Front Face — Hairline Diamond-Cut Titanium Chamfer & Polished Sapphire Glass */}
                    <div
                      className="absolute inset-0 rounded-[25%] p-[1.75px]"
                      style={{
                        transform: `translateZ(${ICON_HALF_DEPTH}px)`,
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        background:
                          'linear-gradient(148deg, rgba(255, 250, 240, 0.9) 0%, rgba(168, 136, 236, 0.42) 45%, rgba(232, 186, 126, 0.65) 100%)',
                        boxShadow:
                          '0 0 42px -6px rgba(138, 92, 246, 0.34), 0 0 22px -4px rgba(255, 210, 136, 0.22)',
                      }}
                    >
                      <div
                        className="relative h-full w-full overflow-hidden rounded-[23.5%] border border-white/15"
                        style={{
                          background: getGradient(cur.colors),
                          boxShadow:
                            'inset 0 1.5px 1px rgba(255, 252, 245, 0.38), inset 0 -2px 8px rgba(0, 0, 0, 0.45)',
                        }}
                      >
                        {/* Custom Uploaded Icon Artwork */}
                        {cur.icon.startsWith('/api/uploads/') ||
                        cur.icon.startsWith('https://') ? (
                          <img
                            src={cur.icon}
                            alt=""
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 h-full w-full rounded-[inherit] object-cover"
                          />
                        ) : null}

                        {/* Polished curved crystal diagonal glass sweep */}
                        <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(138deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.05)_34%,transparent_54%,rgba(164,124,255,0.08)_100%)]" />

                        {/* Dynamic cursor-tracking specular studio glare */}
                        <div
                          ref={glareRef}
                          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
                        />
                      </div>
                    </div>

                    {/* Elevated Front 3D Floating Sculpted Ivory Glyph (for vector icons) */}
                    {!(
                      cur.icon.startsWith('/api/uploads/') ||
                      cur.icon.startsWith('https://')
                    ) && (
                      <div
                        ref={glyphRef}
                        style={{
                          transform: `translate3d(0px, 0px, ${ICON_GLYPH_DEPTH}px)`,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                        }}
                        className="pointer-events-none absolute inset-0 grid place-items-center transition-transform duration-200 ease-out"
                      >
                        <ProductAppGlyph
                          iconId={cur.icon}
                          className="h-[54%] w-[54%]"
                        />
                      </div>
                    )}

                    {/* Back Face (matching upright diamond-cut obsidian sapphire finish) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[25%] p-[1.75px]"
                      style={{
                        transform: `rotateY(180deg) translateZ(${ICON_HALF_DEPTH}px)`,
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        background:
                          'linear-gradient(148deg, rgba(232, 186, 126, 0.65) 0%, rgba(168, 136, 236, 0.42) 50%, rgba(255, 250, 240, 0.9) 100%)',
                        boxShadow:
                          '0 0 42px -6px rgba(138, 92, 246, 0.34), 0 0 22px -4px rgba(255, 210, 136, 0.22)',
                      }}
                    >
                      <div
                        className="relative h-full w-full overflow-hidden rounded-[23.5%] border border-white/15"
                        style={{
                          background: getGradient(cur.colors),
                          boxShadow:
                            'inset 0 1.5px 1px rgba(255, 252, 245, 0.34), inset 0 -2px 8px rgba(0, 0, 0, 0.45)',
                        }}
                      >
                        {cur.icon.startsWith('/api/uploads/') ||
                        cur.icon.startsWith('https://') ? (
                          <img
                            src={cur.icon}
                            alt=""
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 h-full w-full rounded-[inherit] object-cover"
                          />
                        ) : null}
                        <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(138deg,rgba(255,255,255,0.2)_0%,rgba(255,255,255,0.04)_34%,transparent_54%,rgba(232,186,126,0.08)_100%)]" />
                      </div>
                    </div>

                    {/* Elevated Back 3D Floating Sculpted Ivory Glyph */}
                    {!(
                      cur.icon.startsWith('/api/uploads/') ||
                      cur.icon.startsWith('https://')
                    ) && (
                      <div
                        aria-hidden="true"
                        style={{
                          transform: `rotateY(180deg) translateZ(${ICON_GLYPH_DEPTH}px)`,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                        }}
                        className="pointer-events-none absolute inset-0 grid place-items-center"
                      >
                        <ProductAppGlyph
                          iconId={cur.icon}
                          className="h-[54%] w-[54%]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </GalaxyOrbitStage>

            {/* Ground Elevation Shadow (harmonizes softly with active app color) */}
            <div
              className="mx-auto mt-5 h-3 w-3/4 rounded-full bg-[#241E16]/16 blur-lg transition-colors duration-300 dark:bg-[#7C44EB]/28"
              style={product ? { backgroundColor: `${product.colors[0]}48` } : undefined}
            />
          </div>

          {/* Monochromatic Shimmering Brand Wordmark or Active App Title */}
          <div className="min-h-[112px]">
            <AnimatePresence mode="wait" custom={swipeDirection}>
              <motion.div
                key={shownKey}
                custom={swipeDirection}
                variants={prefersReduced ? undefined : captionSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <h1 className="leading-tight">
                  {!product ? (
                    <span className="inline-flex flex-col items-center">
                      <span className="inline-flex items-center justify-center gap-3">
                        <span className="brand-v-letter font-display text-[clamp(34px,5.2vw,52px)] font-bold leading-none">
                          V
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-[clamp(22px,3vw,32px)] w-px bg-gradient-to-b from-transparent via-[#8C785B]/75 to-transparent"
                        />
                        <span className="name-shimmer font-display text-[clamp(28px,4.2vw,42px)] font-semibold leading-none">
                          {cur.name.replace(/^V\s+/i, '')}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-2.5 flex items-center justify-center gap-2.5"
                      >
                        <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#8C785B]/55" />
                        <span className="h-1.5 w-1.5 rotate-45 bg-[#8C785B]/80" />
                        <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#8C785B]/55" />
                      </span>
                    </span>
                  ) : (
                    <span className="name-shimmer text-[clamp(26px,4vw,40px)] font-bold">
                      {cur.name}
                    </span>
                  )}
                </h1>

                <p className="mt-2 text-[15px] text-[color:var(--mut)]">
                  {cur.tagline}
                </p>

                {/* Clean Unboxed Typographic Spec Line when previewing a product */}
                {product && (
                  <div className="mt-2 flex items-center justify-center gap-2 text-xs font-medium text-[color:var(--mut)] tabular-nums">
                    <span>{formatPlatforms(product.platforms)}</span>
                    <span aria-hidden="true" className="text-[#8C785B]/75">
                      ·
                    </span>
                    <span>v{product.version}</span>
                    <span aria-hidden="true" className="text-[#8C785B]/75">
                      ·
                    </span>
                    <span className="font-semibold text-[color:var(--tx)]">
                      {product.isFree ? t.panel.free : `$${product.price}`}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Minimalist Kinetic Sequence Indicator */}
          {totalCount > 1 && (
            <div
              aria-label="Application sequence"
              className="mt-2 flex items-center justify-center gap-1.5"
            >
              {Array.from({ length: totalCount }).map((_, idx) => {
                const isCurrent = activeIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Select application ${idx + 1}`}
                    onClick={() => onSelectIndex?.(idx)}
                    className="group p-1"
                  >
                    <motion.span
                      animate={{
                        width: isCurrent ? 22 : 5,
                        opacity: isCurrent ? 0.92 : 0.24,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 26,
                      }}
                      className="block h-[5px] rounded-full bg-[#1A1815] transition-opacity group-hover:opacity-60 dark:bg-[#F5F3EE]"
                    />
                  </button>
                );
              })}
            </div>
          )}
      </div>
    </main>
  );
}
