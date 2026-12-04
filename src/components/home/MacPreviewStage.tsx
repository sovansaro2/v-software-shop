import {
  useRef,
  type CSSProperties,
  type PointerEvent,
  type TouchEvent,
  type WheelEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Product } from '../../types/product';
import {
  IDLE_STAGE_THEME,
  getGradient,
  getProductTagline,
  type StageIdleTheme,
} from '../../data/products';
import { ProductAppGlyph } from '../products/ProductAppIcon';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguageStore } from '../../store/languageStore';

interface MacPreviewStageProps {
  product: Product | null;
  shownKey: string;
  activeIndex?: number | null;
  totalCount?: number;
  open: boolean;
  swipeDirection: number;
  idleTheme?: StageIdleTheme;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  onSelectIndex?: (index: number) => void;
}

const stageSlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir === 0 ? 0 : dir > 0 ? 230 : -230,
    y: 12,
    scale: 0.72,
    rotateY: dir === 0 ? 0 : dir > 0 ? 36 : -36,
    rotateZ: dir === 0 ? 0 : dir > 0 ? 5 : -5,
    filter: 'blur(12px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    rotateY: 0,
    rotateZ: 0,
    filter: 'blur(0px)',
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir === 0 ? 0 : dir > 0 ? -230 : 230,
    y: 8,
    scale: 0.74,
    rotateY: dir === 0 ? 0 : dir > 0 ? -34 : 34,
    rotateZ: dir === 0 ? 0 : dir > 0 ? -5 : 5,
    filter: 'blur(10px)',
  }),
};

/**
 * Softly v3 Kinetic Center Stage:
 * - True multi-layer 3D tilt (outer obsidian glass bezel, cursor-tracking specular studio glare,
 *   and elevated 3D floating ivory glyph).
 * - 3-Ring Gyroscopic Architectural Orbitals (inner solid + middle fine-dashed compass scale +
 *   outer bronze satellite ring) plus expanding harmonic pulse wave on app transitions.
 * - Strict Horizontal-Only Trackpad Swipe & kinetic spring sequence indicator.
 */
export function MacPreviewStage({
  product,
  shownKey,
  activeIndex = null,
  totalCount = 0,
  open,
  swipeDirection,
  idleTheme = IDLE_STAGE_THEME,
  onSwipeNext,
  onSwipePrev,
  onSelectIndex,
}: MacPreviewStageProps) {
  const prefersReduced = useReducedMotion();
  const lang = useLanguageStore((state) => state.lang);
  const tiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);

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

    if (tiltRef.current) {
      tiltRef.current.style.transform = `perspective(950px) rotateY(${x * 22}deg) rotateX(${-y * 22}deg) scale3d(1.03, 1.03, 1.03)`;
    }
    if (glareRef.current) {
      const gx = 50 - x * 75;
      const gy = 38 - y * 75;
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255, 253, 245, 0.44) 0%, rgba(255, 253, 245, 0.12) 34%, transparent 66%)`;
    }
    if (glyphRef.current) {
      glyphRef.current.style.transform = `translate3d(${x * 12}px, ${y * 12}px, 28px)`;
    }
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = '';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
    if (glyphRef.current) {
      glyphRef.current.style.transform = 'translate3d(0px, 0px, 22px)';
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
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;

    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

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
      <AnimatePresence mode="popLayout" custom={swipeDirection}>
        <motion.div
          key={shownKey}
          custom={swipeDirection}
          variants={prefersReduced ? undefined : stageSlideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            type: 'spring',
            stiffness: 235,
            damping: 25,
            mass: 0.88,
            opacity: { duration: 0.28, ease: 'easeOut' },
            filter: { duration: 0.32, ease: 'easeOut' },
          }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative pt-8 text-center select-none"
        >
          {/* Floating Obsidian Glass Squircle + 3-Ring Gyroscopic Orbitals */}
          <div className="float relative mx-auto mb-[82px] w-[min(168px,28vw)]">
            {/* Expanding Harmonic Water Pulse Wave triggered on every app change */}
            {!prefersReduced && (
              <div
                key={`pulse-${shownKey}`}
                className="stage-pulse-ring"
                style={{ inset: '-32px' }}
              />
            )}

            {/* Inner Orbital Ring (-40px clearance) */}
            <div
              className="ring"
              style={
                {
                  inset: '-40px',
                  animationDuration: '10s',
                } as CSSProperties
              }
            >
              <i />
            </div>

            {/* Middle Architectural Compass Micro-Dashed Ring (-56px) */}
            <div
              className="ring-dashed"
              style={
                {
                  inset: '-56px',
                  animationDuration: '28s',
                  animationDirection: 'reverse',
                } as CSSProperties
              }
            />

            {/* Outer Orbital Ring with Warm Bronze Satellite (-72px clearance) */}
            <div
              className="ring ring-bronze"
              style={
                {
                  inset: '-72px',
                  animationDuration: '16s',
                  animationDirection: 'reverse',
                } as CSSProperties
              }
            >
              <i />
            </div>

            {/* 3D Perspective Multi-Layer Specular App Squircle */}
            <div
              ref={tiltRef}
              className="relative aspect-square rounded-[24%] border border-white/18 transition-transform duration-200 ease-out"
              style={{
                background: getGradient(cur.colors),
                transformStyle: 'preserve-3d',
                boxShadow:
                  '0 34px 56px -22px rgba(24, 20, 15, 0.44), 0 8px 18px -6px rgba(24, 20, 15, 0.22), inset 0 1.5px 0 rgba(255, 252, 245, 0.36)',
              }}
            >
              {/* Static top curved crystal glass sheen */}
              <div className="pointer-events-none absolute inset-0 rounded-[24%] bg-gradient-to-b from-white/24 via-transparent to-black/18" />

              {/* Dynamic cursor-tracking specular studio glare */}
              <div
                ref={glareRef}
                className="pointer-events-none absolute inset-0 rounded-[24%] opacity-0 transition-opacity duration-300"
              />

              {/* Elevated 3D Floating Sculpted Ivory Glyph */}
              <div
                ref={glyphRef}
                style={{ transform: 'translate3d(0px, 0px, 22px)' }}
                className="pointer-events-none absolute inset-0 grid place-items-center transition-transform duration-200 ease-out"
              >
                <ProductAppGlyph
                  iconId={cur.icon}
                  className="h-[54%] w-[54%]"
                />
              </div>
            </div>

            {/* Ground Elevation Shadow */}
            <div className="mx-auto mt-5 h-3 w-3/4 rounded-full bg-[#2A2319]/22 blur-lg" />
          </div>

          {/* Monochromatic Shimmering Brand Wordmark or Active App Title */}
          <motion.h1
            initial={
              prefersReduced
                ? false
                : { opacity: 0, y: 12, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.38,
              delay: 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="leading-tight"
          >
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
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.38,
              delay: 0.09,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-2 text-[color:var(--mut)]"
          >
            {cur.tagline}
          </motion.p>

          {/* Minimalist Kinetic Sequence Indicator */}
          {totalCount > 1 && (
            <div
              aria-label="Application sequence"
              className="mt-5 flex items-center justify-center gap-1.5"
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
                      className="block h-[5px] rounded-full bg-[#1A1815] transition-opacity group-hover:opacity-60"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
