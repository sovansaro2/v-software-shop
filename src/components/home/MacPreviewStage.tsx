import {
  useEffect,
  useRef,
  useState,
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
  /** Pause background galaxy rAF & 3D spin animations when obscured by fullscreen panel */
  paused?: boolean;
  swipeDirection: number;
  idleTheme?: StageIdleTheme;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  onSelectIndex?: (index: number) => void;
  onHoverIndex?: (index: number | null) => void;
  onActivateStage?: () => void;
}

const ICON_HALF_DEPTH = 11;
const ICON_GLYPH_DEPTH = 15;

// 9 optimized Z slices (-9.6px .. +9.6px) for a solid brushed titanium-obsidian sidewall while keeping front & back faces intact
const ICON_DEPTH_SLICES = Array.from({ length: 9 }, (_, idx) => {
  const t = idx / 8; // 0 .. 1 from back to front
  const z = Number((-9.6 + t * 19.2).toFixed(2));
  const edgeProximity = Math.abs(t - 0.5) * 2; // 0 at center, 1 at outer front/back rim
  const isChamferLip = edgeProximity > 0.85;

  const centerSheen = Math.cos((t - 0.5) * Math.PI);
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

  return { z, background, isChamferLip };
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
  paused = false,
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
  const stageRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDocHidden, setIsDocHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isStageInView, setIsStageInView] = useState(true);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let io: IntersectionObserver | null = null;
    const stageEl = stageRef.current;
    if (stageEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setIsStageInView(entry.isIntersecting);
        },
        { threshold: 0 }
      );
      io.observe(stageEl);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      io?.disconnect();
    };
  }, []);

  const isAnimationPaused = paused || isDocHidden || !isStageInView;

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
      tiltRef.current.style.transform = `rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale3d(1.03, 1.03, 1.03)`;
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
      tiltRef.current.style.transform = '';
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
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`absolute inset-x-0 bottom-[116px] top-[52px] z-[2] flex flex-col items-center justify-center px-3 transition-[padding] duration-[800ms] ease-[cubic-bezier(.2,.9,.3,1)] ${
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

      {/* ISOLATED GALAXY STAGE CONTAINER (Dedicated relative container separate from title/subtitle below) */}
      <GalaxyOrbitStage
        pointerRef={pointerTiltRef}
        seedKey={idleTheme.id}
        orbitProducts={products}
        activeIndex={activeIndex}
        selectedIndex={selectedIndex}
        paused={paused}
        onSelectOrbitIndex={onSelectIndex}
        onHoverOrbitIndex={onHoverIndex}
        className="mx-auto mt-1 h-[clamp(264px,45vh,444px)] w-full max-w-[980px] shrink-0"
      >
        {/* Center Core Hub — Exclusively levitates via float while Galaxy stays anchored at exact (width / 2, height / 2) */}
        <div
          className="float relative aspect-square w-[min(148px,22vw,19.5vh)]"
          style={{ animationPlayState: isAnimationPaused ? 'paused' : 'running' }}
        >
          {/* Expanding Cosmic Harmonic Pulse Wave triggered on every app change */}
          {!prefersReduced && !isAnimationPaused && (
            <div
              key={`pulse-${shownKey}`}
              className="stage-pulse-ring"
              style={{ inset: '-28%' }}
            />
          )}

          {/* Ambient Purple-Gold Core Embedding Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 214, 138, 0.34) 0%, rgba(166, 108, 255, 0.32) 46%, rgba(116, 72, 232, 0.14) 72%, transparent 88%)',
            }}
          />

          {/* Subtle Rotating Purple-Gold Accretion Rim embracing the obsidian icon bezel */}
          <div
            aria-hidden="true"
            className="orbital-spin pointer-events-none absolute -inset-3.5 rounded-full opacity-60 blur-xl"
            style={{
              animationDuration: '16s',
              animationPlayState: isAnimationPaused ? 'paused' : 'running',
              background:
                'conic-gradient(from 0deg, rgba(255, 212, 134, 0.52), rgba(176, 110, 255, 0.46), rgba(244, 174, 110, 0.42), rgba(134, 84, 246, 0.48), rgba(255, 212, 134, 0.52))',
            }}
          />

          {/* Clickable 3D Perspective Turntable App Squircle (recessed deep inside the Galaxy core) */}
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
              }}
            >
              <div
                className={`relative h-full w-full ${
                  prefersReduced ? '' : 'icon-turntable-spin'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                  animationPlayState: isAnimationPaused ? 'paused' : 'running',
                }}
              >
                {/* 9-slice Machined 3D Rim Depth Stack (preserving solid sidewall + front/back faces) */}
                {ICON_DEPTH_SLICES.map((slice) => (
                  <div
                    key={slice.z}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[25%]"
                    style={{
                      transform: `translateZ(${slice.z}px)`,
                      background: slice.background,
                      boxShadow: slice.isChamferLip
                        ? undefined
                        : '0 0 0 1px rgba(28, 26, 38, 0.72)',
                    }}
                  />
                ))}

                {/* Front Face — Diamond-Cut Chamfer with Purple-Gold Core Rim Glow */}
                <div
                  className="absolute inset-0 rounded-[25%] p-[2px]"
                  style={{
                    transform: `translateZ(${ICON_HALF_DEPTH}px)`,
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    background:
                      'linear-gradient(145deg, rgba(255, 224, 156, 0.96) 0%, rgba(168, 116, 255, 0.68) 48%, rgba(244, 194, 118, 0.88) 100%)',
                    boxShadow:
                      '0 0 0 1px rgba(255, 222, 152, 0.34), 0 0 26px -2px rgba(162, 108, 255, 0.56), 0 0 48px -4px rgba(255, 200, 114, 0.34), 0 10px 28px -8px rgba(114, 66, 232, 0.45)',
                  }}
                >
                  <div
                    className="relative h-full w-full overflow-hidden rounded-[23.5%] border border-[#FFDFA6]/25"
                    style={{
                      background: getGradient(cur.colors),
                      boxShadow:
                        'inset 0 1.5px 2px rgba(255, 228, 170, 0.46), inset 0 -2px 10px rgba(138, 86, 246, 0.36), inset 0 0 16px rgba(164, 112, 255, 0.16)',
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

                    {/* Polished curved crystal diagonal glass sweep with subtle purple-gold rim bounce */}
                    <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(138deg,rgba(255,238,204,0.24)_0%,rgba(255,255,255,0.05)_34%,transparent_54%,rgba(166,114,255,0.16)_100%)]" />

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

                {/* Back Face (matching purple-gold rim glow) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[25%] p-[2px]"
                  style={{
                    transform: `rotateY(180deg) translateZ(${ICON_HALF_DEPTH}px)`,
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    background:
                      'linear-gradient(145deg, rgba(244, 194, 118, 0.88) 0%, rgba(168, 116, 255, 0.68) 52%, rgba(255, 224, 156, 0.96) 100%)',
                    boxShadow:
                      '0 0 0 1px rgba(255, 222, 152, 0.34), 0 0 26px -2px rgba(162, 108, 255, 0.56), 0 0 48px -4px rgba(255, 200, 114, 0.34), 0 10px 28px -8px rgba(114, 66, 232, 0.45)',
                  }}
                >
                  <div
                    className="relative h-full w-full overflow-hidden rounded-[23.5%] border border-[#FFDFA6]/25"
                    style={{
                      background: getGradient(cur.colors),
                      boxShadow:
                        'inset 0 1.5px 2px rgba(255, 228, 170, 0.42), inset 0 -2px 10px rgba(138, 86, 246, 0.36), inset 0 0 16px rgba(164, 112, 255, 0.16)',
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
                    <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(138deg,rgba(255,238,204,0.22)_0%,rgba(255,255,255,0.04)_34%,transparent_54%,rgba(166,114,255,0.16)_100%)]" />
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
        </div>
      </GalaxyOrbitStage>

      {/* SEPARATE TITLE / SUBTITLE / SEQUENCE BLOCK BELOW THE GALAXY STAGE */}
      <div className="relative z-[3] mt-7 w-full max-w-xl text-center select-none">
        {/* Monochromatic Shimmering Brand Wordmark or Active App Title */}
        <div className="min-h-[104px] pt-1">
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
                          className="h-[clamp(22px,3vw,32px)] w-px bg-gradient-to-b from-transparent via-[color:var(--accent)]/75 to-transparent"
                        />
                        <span className="name-shimmer font-display text-[clamp(28px,4.2vw,42px)] font-semibold leading-none">
                          {cur.name.replace(/^V\s+/i, '')}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-2.5 flex items-center justify-center gap-2.5"
                      >
                        <span className="h-px w-10 bg-gradient-to-r from-transparent to-[color:var(--accent)]/55" />
                        <span className="h-1.5 w-1.5 rotate-45 bg-[color:var(--accent)]/80" />
                        <span className="h-px w-10 bg-gradient-to-l from-transparent to-[color:var(--accent)]/55" />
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
                    <span aria-hidden="true" className="text-[color:var(--accent)]/75">
                      ·
                    </span>
                    <span>v{product.version}</span>
                    <span aria-hidden="true" className="text-[color:var(--accent)]/75">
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
                      className="block h-[5px] rounded-full bg-[color:var(--ink)] transition-opacity group-hover:opacity-60"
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
