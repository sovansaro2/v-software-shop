import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import type { Product } from '../../types/product';
import { ProductAppGlyph, getIconPalette } from '../products/ProductAppIcon';
import { isUploadedAssetUrl } from '../../lib/softwareValidation';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useThemeStore } from '../../store/themeStore';

interface PointerTilt {
  x: number;
  y: number;
}

interface GalaxyOrbitStageProps {
  /** Ref holding normalized pointer coordinates (-0.5..0.5) for zero-rerender 3D galaxy tilt */
  pointerRef: MutableRefObject<PointerTilt>;
  /** Seed key to subtly vary starfield distribution per workspace */
  seedKey?: string;
  /** Featured apps orbiting in a 3D ring around the Galaxy (up to 5 shown simultaneously) */
  orbitProducts?: Product[];
  /** Currently hovered/highlighted product index */
  activeIndex?: number | null;
  /** Explicitly clicked/selected product index — whips smoothly to the front spotlight */
  selectedIndex?: number | null;
  /** Pause the rAF animation loop when obscured (e.g. expanded fullscreen panel) */
  paused?: boolean;
  /** Called when an orbiting app satellite is clicked */
  onSelectOrbitIndex?: (index: number) => void;
  /** Called when an orbiting app satellite is hovered */
  onHoverOrbitIndex?: (index: number | null) => void;
  /** Optional className for sizing the isolated relative galaxy stage container */
  className?: string;
  /** The floating 3D center core icon nestled INSIDE the exact heart of the 3D Spiral Galaxy */
  children: ReactNode;
}

interface ArrivalBurst {
  age: number;
  duration: number;
  sparks: Array<{
    angle: number;
    speed: number;
    size: number;
    colorIdx: number;
  }>;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface NebulaCloud {
  rNorm: number;
  baseAngle: number;
  sizeNorm: number;
  stretch: number;
  alpha: number;
  colorIdx: number;
  zNorm: number;
  speedMul: number;
}

interface GalaxyStar {
  rNorm: number;
  angle: number;
  speed: number;
  zNorm: number;
  size: number;
  baseAlpha: number;
  twinkleFreq: number;
  twinklePhase: number;
  colorIdx: number;
  kind: 'dust' | 'pin' | 'jewel' | 'flare';
}

interface GalacticComet {
  rNorm: number;
  angle: number;
  speed: number;
  tailArc: number;
  zNorm: number;
  colorHeadIdx: number;
  colorHeadLight: RGB;
  colorMidLight: RGB;
  colorTailLight: RGB;
  colorHeadDark: RGB;
  colorMidDark: RGB;
  colorTailDark: RGB;
  width: number;
}

type SpriteSurface = OffscreenCanvas | HTMLCanvasElement;

interface ThemeSpriteAtlas {
  dots: SpriteSurface[];
  jewels: SpriteSurface[];
  flares: SpriteSurface[];
  clouds: SpriteSurface[];
  outerMist: SpriteSurface;
  frontVeil: SpriteSurface;
  spotGlow: SpriteSurface;
}

// Jewel-tone cosmic pigments calibrated for Porcelain Daylight mode
const LIGHT_PALETTE = {
  gold: { r: 232, g: 158, b: 68 },
  amberRose: { r: 218, g: 104, b: 146 },
  magenta: { r: 192, g: 76, b: 168 },
  violet: { r: 118, g: 72, b: 224 },
  indigo: { r: 68, g: 88, b: 212 },
  sapphire: { r: 44, g: 138, b: 230 },
  cyan: { r: 42, g: 178, b: 224 },
  ivory: { r: 255, g: 253, b: 249 },
};

// Deep-space astronomical starlight pigments calibrated for Cosmic Obsidian Dark Mode
const DARK_PALETTE = {
  gold: { r: 255, g: 212, b: 138 },
  amberRose: { r: 248, g: 132, b: 186 },
  magenta: { r: 222, g: 108, b: 236 },
  violet: { r: 152, g: 112, b: 255 },
  indigo: { r: 96, g: 128, b: 255 },
  sapphire: { r: 88, g: 184, b: 255 },
  cyan: { r: 132, g: 226, b: 255 },
  ivory: { r: 255, g: 254, b: 252 },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: RGB, c2: RGB, t: number): RGB {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(lerp(c1.r, c2.r, clamped)),
    g: Math.round(lerp(c1.g, c2.g, clamped)),
    b: Math.round(lerp(c1.b, c2.b, clamped)),
  };
}

// 10 quantized cosmic color buckets covering the full golden-core to sapphire/cyan arm spectrum
const LIGHT_BUCKETS: RGB[] = [
  LIGHT_PALETTE.gold, // 0
  lerpColor(LIGHT_PALETTE.gold, LIGHT_PALETTE.amberRose, 0.55), // 1
  LIGHT_PALETTE.amberRose, // 2
  LIGHT_PALETTE.magenta, // 3
  lerpColor(LIGHT_PALETTE.amberRose, LIGHT_PALETTE.violet, 0.55), // 4
  LIGHT_PALETTE.violet, // 5
  LIGHT_PALETTE.indigo, // 6
  lerpColor(LIGHT_PALETTE.violet, LIGHT_PALETTE.sapphire, 0.55), // 7
  LIGHT_PALETTE.sapphire, // 8
  LIGHT_PALETTE.cyan, // 9
];

const DARK_BUCKETS: RGB[] = [
  DARK_PALETTE.gold, // 0
  lerpColor(DARK_PALETTE.gold, DARK_PALETTE.amberRose, 0.55), // 1
  DARK_PALETTE.amberRose, // 2
  DARK_PALETTE.magenta, // 3
  lerpColor(DARK_PALETTE.amberRose, DARK_PALETTE.violet, 0.55), // 4
  DARK_PALETTE.violet, // 5
  DARK_PALETTE.indigo, // 6
  lerpColor(DARK_PALETTE.violet, DARK_PALETTE.sapphire, 0.55), // 7
  DARK_PALETTE.sapphire, // 8
  DARK_PALETTE.cyan, // 9
];

function bucketIndexForRadius(rNorm: number, armIndex: number, jitter: number): number {
  const t = Math.max(0, Math.min(1, (rNorm - 0.36) / 0.56 + jitter * 0.14));
  if (armIndex % 2 === 0) {
    if (t < 0.16) return 0;
    if (t < 0.3) return 1;
    if (t < 0.44) return 2;
    if (t < 0.58) return 4;
    if (t < 0.72) return 5;
    if (t < 0.86) return 7;
    return 8;
  }
  if (t < 0.15) return 0;
  if (t < 0.3) return 3;
  if (t < 0.48) return 5;
  if (t < 0.68) return 6;
  if (t < 0.84) return 8;
  return 9;
}

function cosmicColorForRadius(
  rNorm: number,
  armIndex: number,
  jitter: number,
  palette: typeof LIGHT_PALETTE
): RGB {
  const t = Math.max(0, Math.min(1, (rNorm - 0.36) / 0.56 + jitter * 0.14));
  if (armIndex % 2 === 0) {
    if (t < 0.28) return lerpColor(palette.gold, palette.amberRose, t / 0.28);
    if (t < 0.62) return lerpColor(palette.amberRose, palette.violet, (t - 0.28) / 0.34);
    return lerpColor(palette.violet, palette.sapphire, (t - 0.62) / 0.38);
  }
  if (t < 0.24) return lerpColor(palette.gold, palette.magenta, t / 0.24);
  if (t < 0.58) return lerpColor(palette.magenta, palette.indigo, (t - 0.24) / 0.34);
  return lerpColor(palette.indigo, palette.cyan, (t - 0.58) / 0.42);
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed || 1337;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRand(rng: () => number): number {
  const u = Math.max(1e-6, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  const narrowViewport = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return coarsePointer || narrowViewport || cores <= 4 || memory <= 4 || saveData;
}

function createOffscreenSurface(size: number): {
  canvas: SpriteSurface;
  ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
} {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(size, size);
    return { canvas, ctx: canvas.getContext('2d') };
  }
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function buildThemeSpriteAtlas(isDark: boolean): ThemeSpriteAtlas {
  const buckets = isDark ? DARK_BUCKETS : LIGHT_BUCKETS;
  const ivory = isDark ? DARK_PALETTE.ivory : LIGHT_PALETTE.ivory;
  const dotIvoryMix = isDark ? 0.35 : 0.12;
  const jewelIvoryMix = isDark ? 0.46 : 0.22;
  const flareIvoryMix = isDark ? 0.58 : 0.3;

  // 1. Pre-rendered soft pinpoint dot sprites (24x24) for dust & pin stars
  const dots = buckets.map((baseCol) => {
    const col = lerpColor(baseCol, ivory, dotIvoryMix);
    const size = 24;
    const half = size * 0.5;
    const { canvas, ctx } = createOffscreenSurface(size);
    if (ctx) {
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, 1)`);
      grad.addColorStop(0.55, `rgba(${col.r}, ${col.g}, ${col.b}, 0.85)`);
      grad.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(half, half, half, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });

  // 2. Pre-rendered jewel star sprites (64x64): radial halo + bright white core
  const jewels = buckets.map((baseCol) => {
    const col = lerpColor(baseCol, ivory, jewelIvoryMix);
    const size = 64;
    const half = size * 0.5;
    const { canvas, ctx } = createOffscreenSurface(size);
    if (ctx) {
      const halo = ctx.createRadialGradient(half, half, 0, half, half, half);
      halo.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, ${isDark ? 0.72 : 0.55})`);
      halo.addColorStop(0.45, `rgba(${col.r}, ${col.g}, ${col.b}, ${isDark ? 0.24 : 0.16})`);
      halo.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(half, half, half, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 254, 250, 1)';
      ctx.beginPath();
      ctx.arc(half, half, size * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });

  // 3. Pre-rendered 4-point JWST diffraction flare sprites (96x96)
  const flares = buckets.map((baseCol) => {
    const col = lerpColor(baseCol, ivory, flareIvoryMix);
    const size = 96;
    const half = size * 0.5;
    const spikeR = half / (isDark ? 2.4 : 1.9);
    const { canvas, ctx } = createOffscreenSurface(size);
    if (ctx) {
      ctx.save();
      ctx.translate(half, half);

      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, half);
      halo.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, ${isDark ? 0.55 : 0.42})`);
      halo.addColorStop(0.4, `rgba(${col.r}, ${col.g}, ${col.b}, ${isDark ? 0.16 : 0.1})`);
      halo.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, half, 0, Math.PI * 2);
      ctx.fill();

      const thin = Math.max(1.2, spikeR * 0.11);
      ctx.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, 0.92)`;
      ctx.beginPath();
      ctx.moveTo(0, -spikeR);
      ctx.quadraticCurveTo(thin, -thin, spikeR, 0);
      ctx.quadraticCurveTo(thin, thin, 0, spikeR);
      ctx.quadraticCurveTo(-thin, thin, -spikeR, 0);
      ctx.quadraticCurveTo(-thin, -thin, 0, -spikeR);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 254, 252, 1)';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.8, spikeR * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return canvas;
  });

  // 4. Pre-rendered soft volumetric nebula dust cloud sprites (128x128)
  const clouds = buckets.map((col) => {
    const size = 128;
    const half = size * 0.5;
    const { canvas, ctx } = createOffscreenSurface(size);
    if (ctx) {
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, 1)`);
      grad.addColorStop(0.45, `rgba(${col.r}, ${col.g}, ${col.b}, 0.46)`);
      grad.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(half, half, half, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });

  // 5. Pre-rendered galactic bulge mist (256x256)
  const outerMistSurf = createOffscreenSurface(256);
  if (outerMistSurf.ctx) {
    const half = 128;
    const grad = outerMistSurf.ctx.createRadialGradient(half, half, half * 0.09, half, half, half);
    if (isDark) {
      grad.addColorStop(0, 'rgba(255, 214, 146, 0.28)');
      grad.addColorStop(0.22, 'rgba(222, 114, 198, 0.16)');
      grad.addColorStop(0.48, 'rgba(116, 86, 232, 0.11)');
      grad.addColorStop(0.76, 'rgba(58, 128, 224, 0.036)');
      grad.addColorStop(1, 'rgba(58, 128, 224, 0)');
    } else {
      grad.addColorStop(0, 'rgba(236, 168, 76, 0.2)');
      grad.addColorStop(0.24, 'rgba(204, 82, 162, 0.12)');
      grad.addColorStop(0.5, 'rgba(118, 74, 224, 0.085)');
      grad.addColorStop(0.78, 'rgba(42, 134, 224, 0.026)');
      grad.addColorStop(1, 'rgba(42, 134, 224, 0)');
    }
    outerMistSurf.ctx.fillStyle = grad;
    outerMistSurf.ctx.beginPath();
    outerMistSurf.ctx.arc(half, half, half, 0, Math.PI * 2);
    outerMistSurf.ctx.fill();
  }

  // 6. Pre-rendered foreground equatorial veil (256x256)
  const frontVeilSurf = createOffscreenSurface(256);
  if (frontVeilSurf.ctx) {
    const half = 128;
    const grad = frontVeilSurf.ctx.createRadialGradient(half, half, 0, half, half, half);
    if (isDark) {
      grad.addColorStop(0, 'rgba(255, 210, 158, 0.23)');
      grad.addColorStop(0.36, 'rgba(182, 118, 255, 0.16)');
      grad.addColorStop(0.72, 'rgba(88, 178, 255, 0.07)');
      grad.addColorStop(1, 'rgba(88, 178, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 248, 238, 0.28)');
      grad.addColorStop(0.42, 'rgba(162, 116, 236, 0.14)');
      grad.addColorStop(0.76, 'rgba(66, 148, 232, 0.055)');
      grad.addColorStop(1, 'rgba(66, 148, 232, 0)');
    }
    frontVeilSurf.ctx.fillStyle = grad;
    frontVeilSurf.ctx.beginPath();
    frontVeilSurf.ctx.arc(half, half, half, 0, Math.PI * 2);
    frontVeilSurf.ctx.fill();
  }

  // 7. Pre-rendered front spotlight glow (128x128)
  const spotGlowSurf = createOffscreenSurface(128);
  if (spotGlowSurf.ctx) {
    const half = 64;
    const grad = spotGlowSurf.ctx.createRadialGradient(half, half, 4, half, half, half);
    if (isDark) {
      grad.addColorStop(0, 'rgba(255, 224, 156, 0.44)');
      grad.addColorStop(0.45, 'rgba(176, 126, 255, 0.24)');
      grad.addColorStop(1, 'rgba(88, 184, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(238, 168, 76, 0.34)');
      grad.addColorStop(0.48, 'rgba(142, 92, 232, 0.16)');
      grad.addColorStop(1, 'rgba(42, 138, 228, 0)');
    }
    spotGlowSurf.ctx.fillStyle = grad;
    spotGlowSurf.ctx.beginPath();
    spotGlowSurf.ctx.arc(half, half, half, 0, Math.PI * 2);
    spotGlowSurf.ctx.fill();
  }

  return {
    dots,
    jewels,
    flares,
    clouds,
    outerMist: outerMistSurf.canvas,
    frontVeil: frontVeilSurf.canvas,
    spotGlow: spotGlowSurf.canvas,
  };
}

// Module-level cached OffscreenCanvas sprite atlases (built lazily once per theme)
let cachedLightAtlas: ThemeSpriteAtlas | null = null;
let cachedDarkAtlas: ThemeSpriteAtlas | null = null;

function getSpriteAtlas(isDark: boolean): ThemeSpriteAtlas {
  if (isDark) {
    if (!cachedDarkAtlas) cachedDarkAtlas = buildThemeSpriteAtlas(true);
    return cachedDarkAtlas;
  }
  if (!cachedLightAtlas) cachedLightAtlas = buildThemeSpriteAtlas(false);
  return cachedLightAtlas;
}

/**
 * Grand-Design Dual-Layer 3D Spiral Galaxy Stage:
 * - Pre-renders all star, diffraction-flare, nebula-cloud, and glow sprites onto OffscreenCanvas
 *   so zero createRadialGradient allocations run inside the per-frame rAF loop.
 * - Adapts star and geometry density automatically (~400 stars on mobile / low-power GPUs).
 * - Pauses rAF completely when document.hidden or when the inspector panel is expanded fullscreen.
 */
export function GalaxyOrbitStage({
  pointerRef,
  seedKey = 'v-software',
  orbitProducts = [],
  activeIndex = null,
  selectedIndex = null,
  paused = false,
  onSelectOrbitIndex,
  onHoverOrbitIndex,
  className,
  children,
}: GalaxyOrbitStageProps) {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const orbitItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const orbitPausedRef = useRef(false);
  const hoveredSlotRef = useRef<number | null>(null);
  const orbitCountRef = useRef(0);
  const lockedSlotRef = useRef<number | null>(null);
  const burstSignalRef = useRef(0);
  const prevSelectedProductRef = useRef<number | null>(null);
  const pausedRef = useRef(paused);
  const loopSyncRef = useRef<(() => void) | null>(null);
  const [hoveredOrbitIdx, setHoveredOrbitIdx] = useState<number | null>(null);

  // Build 5 orbiting slots; if user picks an app beyond index 4 from Dock/Swipe, bring it into slot 4
  const orbitEntries = orbitProducts.slice(0, 5).map((item, index) => ({
    product: item,
    productIndex: index,
  }));
  if (
    selectedIndex !== null &&
    selectedIndex >= 5 &&
    selectedIndex < orbitProducts.length &&
    orbitEntries.length === 5
  ) {
    orbitEntries[4] = {
      product: orbitProducts[selectedIndex],
      productIndex: selectedIndex,
    };
  }

  orbitCountRef.current = orbitEntries.length;

  const lockedSlot =
    selectedIndex === null
      ? null
      : orbitEntries.findIndex((entry) => entry.productIndex === selectedIndex);
  lockedSlotRef.current = lockedSlot !== null && lockedSlot >= 0 ? lockedSlot : null;

  if (selectedIndex !== prevSelectedProductRef.current) {
    prevSelectedProductRef.current = selectedIndex;
    if (selectedIndex !== null) {
      burstSignalRef.current += 1;
    }
  }

  const prefersReduced = useReducedMotion();
  const theme = useThemeStore((state) => state.theme);
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';

  // Pause/resume rAF immediately without tearing down canvases or regenerating stars
  useEffect(() => {
    pausedRef.current = paused;
    loopSyncRef.current?.();
  }, [paused]);

  useEffect(() => {
    const backCanvas = backCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    if (!backCanvas || !frontCanvas) return;

    const backCtx = backCanvas.getContext('2d');
    const frontCtx = frontCanvas.getContext('2d');
    if (!backCtx || !frontCtx) return;

    const lowPower = isLowPowerDevice();
    const rng = createRng(hashSeed(seedKey) ^ 0x9e3779b9);

    // Warm up the active theme sprite atlas before frame 1
    getSpriteAtlas(isDarkRef.current);

    // 2 primary grand-design spiral arms + 2 delicate braided secondary arms
    const ARM_COUNT = 4;
    const SPIRAL_TWIST = 3.15;
    const SPIRAL_R0 = 0.23;

    // 1. Soft organic volumetric nebula clouds sweeping behind & across the recessed icon
    const nebulaClouds: NebulaCloud[] = [];
    for (let arm = 0; arm < ARM_COUNT; arm++) {
      const isPrimary = arm % 2 === 0;
      const armOffset = (arm * Math.PI * 2) / ARM_COUNT + (isPrimary ? 0 : 0.22);
      const count = lowPower ? (isPrimary ? 16 : 10) : isPrimary ? 30 : 20;
      for (let i = 0; i < count; i++) {
        const frac = i / (count - 1);
        const rNorm = lerp(0.25, isPrimary ? 0.86 : 0.79, Math.pow(frac, 0.92));
        const spiralAngle =
          armOffset +
          SPIRAL_TWIST * Math.log(rNorm / SPIRAL_R0) +
          gaussianRand(rng) * (isPrimary ? 0.14 : 0.18);
        const envelope = Math.sin(frac * Math.PI);
        const jitter = rng() - 0.5;
        nebulaClouds.push({
          rNorm,
          baseAngle: spiralAngle,
          sizeNorm: lerp(0.11, 0.22, frac) * (0.85 + rng() * 0.3),
          stretch: 1.75 + rng() * 0.65,
          alpha: (isPrimary ? 0.066 : 0.044) * (0.42 + envelope * 0.92) * (0.85 + rng() * 0.3),
          colorIdx: bucketIndexForRadius(rNorm, arm, jitter),
          zNorm: gaussianRand(rng) * 0.018,
          speedMul: 0.92 + rng() * 0.16,
        });
      }
    }

    // 2. Adaptive starfield: ~400 stars on mobile / low-power GPU, 1,100 on desktop GPU
    const stars: GalaxyStar[] = [];
    const TOTAL_STARS = lowPower ? 400 : 1100;
    const armStarLimit = Math.round(TOTAL_STARS * 0.727);
    const coreClusterLimit = Math.round(TOTAL_STARS * 0.855);

    for (let i = 0; i < TOTAL_STARS; i++) {
      const isArmStar = i < armStarLimit;
      const isCoreCluster = !isArmStar && i < coreClusterLimit;
      const arm = i % ARM_COUNT;
      const isPrimary = arm % 2 === 0;
      const armOffset = (arm * Math.PI * 2) / ARM_COUNT + (isPrimary ? 0 : 0.22);

      let rNorm: number;
      let angle: number;
      let zNorm: number;

      if (isArmStar) {
        const u = Math.pow(rng(), 0.78);
        rNorm = lerp(0.25, 0.91, u);
        const armScatter = gaussianRand(rng) * lerp(0.14, 0.42, u);
        angle = armOffset + SPIRAL_TWIST * Math.log(rNorm / SPIRAL_R0) + armScatter;
        zNorm = gaussianRand(rng) * lerp(0.014, 0.038, u);
      } else if (isCoreCluster) {
        rNorm = lerp(0.18, 0.54, Math.pow(rng(), 0.74));
        angle = rng() * Math.PI * 2;
        zNorm = gaussianRand(rng) * 0.046;
      } else {
        rNorm = lerp(0.44, 0.96, Math.pow(rng(), 0.65));
        angle = rng() * Math.PI * 2;
        zNorm = gaussianRand(rng) * 0.068;
      }

      const rollKind = rng();
      let kind: GalaxyStar['kind'] = 'dust';
      if (isArmStar && rollKind < 0.022 && rNorm > 0.42 && rNorm < 0.86) {
        kind = 'flare';
      } else if (rollKind < 0.12) {
        kind = 'jewel';
      } else if (rollKind < 0.36) {
        kind = 'pin';
      }

      const speed = (0.14 + rng() * 0.045) / Math.pow(rNorm + 0.18, 0.8);
      const jitter = rng() - 0.5;

      stars.push({
        rNorm,
        angle,
        speed,
        zNorm,
        size:
          kind === 'flare'
            ? 2.2 + rng() * 1.8
            : kind === 'jewel'
              ? 1.05 + rng() * 0.85
              : kind === 'pin'
                ? 0.65 + rng() * 0.55
                : 0.38 + rng() * 0.45,
        baseAlpha:
          kind === 'flare'
            ? 0.88 + rng() * 0.12
            : kind === 'jewel'
              ? 0.68 + rng() * 0.26
              : kind === 'pin'
                ? 0.42 + rng() * 0.36
                : 0.18 + rng() * 0.34,
        twinkleFreq: 1.1 + rng() * 2.9,
        twinklePhase: rng() * Math.PI * 2,
        colorIdx: bucketIndexForRadius(rNorm, arm, jitter),
        kind,
      });
    }

    // 3. Three silky gossamer shooting-star comets
    const comets: GalacticComet[] = [
      {
        rNorm: 0.32,
        angle: 0.65,
        speed: 0.48,
        tailArc: 1.65,
        zNorm: 0.012,
        colorHeadIdx: 0,
        colorHeadLight: LIGHT_PALETTE.gold,
        colorMidLight: LIGHT_PALETTE.amberRose,
        colorTailLight: LIGHT_PALETTE.violet,
        colorHeadDark: DARK_PALETTE.gold,
        colorMidDark: DARK_PALETTE.amberRose,
        colorTailDark: DARK_PALETTE.violet,
        width: 1.9,
      },
      {
        rNorm: 0.62,
        angle: 2.85,
        speed: 0.32,
        tailArc: 1.8,
        zNorm: -0.01,
        colorHeadIdx: 9,
        colorHeadLight: LIGHT_PALETTE.cyan,
        colorMidLight: LIGHT_PALETTE.sapphire,
        colorTailLight: LIGHT_PALETTE.violet,
        colorHeadDark: DARK_PALETTE.cyan,
        colorMidDark: DARK_PALETTE.sapphire,
        colorTailDark: DARK_PALETTE.violet,
        width: 1.75,
      },
      {
        rNorm: 0.84,
        angle: 4.75,
        speed: -0.21,
        tailArc: 1.45,
        zNorm: 0.014,
        colorHeadIdx: 3,
        colorHeadLight: LIGHT_PALETTE.magenta,
        colorMidLight: LIGHT_PALETTE.violet,
        colorTailLight: LIGHT_PALETTE.indigo,
        colorHeadDark: DARK_PALETTE.magenta,
        colorMidDark: DARK_PALETTE.violet,
        colorTailDark: DARK_PALETTE.indigo,
        width: 1.5,
      },
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let maxDpr = lowPower ? 1.5 : 2;

    const resize = () => {
      width = Math.max(1, backCanvas.clientWidth || backCanvas.offsetWidth);
      height = Math.max(1, backCanvas.clientHeight || backCanvas.offsetHeight);
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      backCanvas.width = Math.round(width * dpr);
      backCanvas.height = Math.round(height * dpr);
      frontCanvas.width = Math.round(width * dpr);
      frontCanvas.height = Math.round(height * dpr);

      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(backCanvas);

    let rafId = 0;
    let isLoopRunning = false;
    let inView = true;
    let lastTime = performance.now();
    let elapsed = 0;
    let nebulaRot = 0;
    let orbitAngle = 0.35;
    let orbitVelocity = 0.24;

    // Silent one-way FPS governor: 2s average frame-time window; < 45fps twice consecutively -> cap DPR <= 1.25 & trim ~35% stars
    let governorDegraded = false;
    let lowFpsStreak = 0;
    let fpsSampleTime = 0;
    let fpsSampleFrames = 0;
    let lastSampleNow = performance.now();
    let lastBurstSignal = burstSignalRef.current;
    let pendingArrivalBurst = false;
    let arrivalBurst: ArrivalBurst | null = null;
    let smoothPx = 0;
    let smoothPy = 0;

    const spawnArrivalBurst = () => {
      const sparkIndices = [0, 2, 5, 9];
      const count = lowPower ? 18 : 28;
      const sparks = Array.from({ length: count }, (_, idx) => ({
        angle: (idx / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
        speed: 48 + Math.random() * 96,
        size: 1.4 + Math.random() * 2.4,
        colorIdx: sparkIndices[idx % sparkIndices.length],
      }));
      arrivalBurst = { age: 0, duration: 0.92, sparks };
    };

    const project = (
      angle: number,
      rNorm: number,
      zNorm: number,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      cosR: number,
      sinR: number
    ) => {
      const lx = Math.cos(angle) * rNorm * rx;
      const ly = Math.sin(angle) * rNorm * ry + zNorm * rx;
      return {
        x: cx + lx * cosR - ly * sinR,
        y: cy + lx * sinR + ly * cosR,
        depth: Math.sin(angle),
      };
    };

    const drawSpriteCentered = (
      ctx: CanvasRenderingContext2D,
      sprite: SpriteSurface,
      x: number,
      y: number,
      radius: number,
      alpha: number
    ) => {
      ctx.globalAlpha = alpha;
      const d = radius * 2;
      ctx.drawImage(sprite, x - radius, y - radius, d, d);
    };

    const filamentSteps = lowPower ? 34 : 56;
    const cometSegments = lowPower ? 22 : 36;
    const wakeSegments = lowPower ? 12 : 20;

    const renderFrame = (now: number) => {
      if (!governorDegraded && !prefersReduced) {
        const frameDelta = now - lastSampleNow;
        lastSampleNow = now;
        if (frameDelta > 0 && frameDelta < 250) {
          fpsSampleTime += frameDelta;
          fpsSampleFrames++;
          if (fpsSampleTime >= 2000) {
            const avgFps = (fpsSampleFrames * 1000) / fpsSampleTime;
            if (avgFps < 45) {
              lowFpsStreak++;
              if (lowFpsStreak >= 2) {
                governorDegraded = true;
                maxDpr = Math.min(maxDpr, 1.25);
                let writeIdx = 0;
                for (let i = 0; i < stars.length; i++) {
                  if ((i * 7) % 20 >= 7) {
                    stars[writeIdx++] = stars[i];
                  }
                }
                stars.length = Math.max(1, writeIdx);
                resize();
              }
            } else {
              lowFpsStreak = 0;
            }
            fpsSampleTime = 0;
            fpsSampleFrames = 0;
          }
        }
      }

      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const targetPx = prefersReduced ? 0 : pointerRef.current.x;
      const targetPy = prefersReduced ? 0 : pointerRef.current.y;
      smoothPx += (targetPx - smoothPx) * 0.065;
      smoothPy += (targetPy - smoothPy) * 0.065;

      const inclination = 0.5 + smoothPy * 0.08;
      const roll = -0.1 + smoothPx * 0.07;
      const cosR = Math.cos(roll);
      const sinR = Math.sin(roll);
      // Dynamically align the locked front satellite directly underneath the center icon (x = cx) and title
      const FRONT_ANGLE = Math.PI * 0.5 - Math.atan(inclination * Math.tan(roll));

      const orbitCountNow = orbitCountRef.current;
      const lockedSlotNow = lockedSlotRef.current;

      if (burstSignalRef.current !== lastBurstSignal) {
        lastBurstSignal = burstSignalRef.current;
        pendingArrivalBurst = true;
      }

      if (!prefersReduced) {
        elapsed += dt;

        if (lockedSlotNow !== null && orbitCountNow > 0) {
          const baseOffset = (lockedSlotNow * Math.PI * 2) / orbitCountNow;
          let err = (FRONT_ANGLE - (baseOffset + orbitAngle)) % (Math.PI * 2);
          if (err > Math.PI) err -= Math.PI * 2;
          if (err < -Math.PI) err += Math.PI * 2;

          const stiffness = 36;
          const damping = 8.4;
          orbitVelocity += (err * stiffness - orbitVelocity * damping) * dt;
          orbitAngle += orbitVelocity * dt;

          if (pendingArrivalBurst && Math.abs(err) < 0.28) {
            pendingArrivalBurst = false;
            spawnArrivalBurst();
          }
        } else {
          pendingArrivalBurst = false;
          const targetCruise = orbitPausedRef.current ? 0.032 : 0.24;
          orbitVelocity += (targetCruise - orbitVelocity) * Math.min(1, dt * 6);
          orbitAngle += orbitVelocity * dt;
        }

        nebulaRot += dt * (0.13 + orbitVelocity * 0.09);

        if (arrivalBurst) {
          arrivalBurst.age += dt;
          if (arrivalBurst.age >= arrivalBurst.duration) {
            arrivalBurst = null;
          }
        }
      } else if (lockedSlotNow !== null && orbitCountNow > 0) {
        const baseOffset = (lockedSlotNow * Math.PI * 2) / orbitCountNow;
        orbitAngle = FRONT_ANGLE - baseOffset;
        orbitVelocity = 0;
      }

      const isDark = isDarkRef.current;
      const activePalette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
      const atlas = getSpriteAtlas(isDark);

      backCtx.globalAlpha = 1;
      frontCtx.globalAlpha = 1;
      backCtx.globalCompositeOperation = 'source-over';
      frontCtx.globalCompositeOperation = 'source-over';
      backCtx.clearRect(0, 0, width, height);
      frontCtx.clearRect(0, 0, width, height);

      // Exact Center Lock: both Back and Front canvases share (cx, cy) = (width / 2, height / 2)
      const cx = width * 0.5;
      const cy = height * 0.5;
      // Shared ellipse radii (rx, ry) & tilt angle (roll) driving both Canvas spirals and orbiting app icons
      const rx = Math.min(width * 0.45, (height * 0.45) / inclination);
      const ry = rx * inclination;

      // ================================================================
      // PASS 1 (BACK ONLY): Pre-rendered Galactic Bulge & Starlight Mist
      // ================================================================
      const outerR = rx * 0.9;
      backCtx.save();
      backCtx.translate(cx, cy);
      backCtx.rotate(roll);
      backCtx.scale(1, inclination * 1.24);
      backCtx.drawImage(atlas.outerMist, -outerR, -outerR, outerR * 2, outerR * 2);
      backCtx.restore();

      // Back canvas uses screen in Dark Mode; Front canvas strictly uses soft additive ('lighter')
      // so foreground spiral dust & starlight softly wrap across the lower/front edge of the center core
      const backDustBlend: GlobalCompositeOperation = isDark ? 'screen' : 'source-over';
      backCtx.globalCompositeOperation = backDustBlend;
      frontCtx.globalCompositeOperation = 'lighter';

      // PASS 1B (FRONT ONLY — strictly concentric with (cx, cy) so foreground glow subtly wraps the core without washing it out)
      const veilR = rx * 0.48;
      frontCtx.save();
      frontCtx.translate(cx, cy);
      frontCtx.rotate(roll);
      frontCtx.scale(1, inclination * 0.6);
      frontCtx.globalAlpha = isDark ? 0.55 : 0.34;
      frontCtx.drawImage(atlas.frontVeil, -veilR, -veilR, veilR * 2, veilR * 2);
      frontCtx.restore();

      // ================================================================
      // PASS 2 (BACK depth <= 0, FRONT depth > 0): Soft Volumetric 4-Arm Nebula Dust Clouds
      // ================================================================
      const cloudBoost = isDark ? 1.12 : 0.96;
      for (let i = 0; i < nebulaClouds.length; i++) {
        const cloud = nebulaClouds[i];
        const a = cloud.baseAngle + nebulaRot * cloud.speedMul;
        const p = project(a, cloud.rNorm, cloud.zNorm, cx, cy, rx, ry, cosR, sinR);
        const isFront = p.depth > 0;
        const targetCtx = isFront ? frontCtx : backCtx;

        const depthScale = 0.86 + (p.depth + 1) * 0.15;
        // Soften additive foreground dust across the core so it subtly wraps the lower/front rim without washing out the icon
        const frontClarity = isFront
          ? (cloud.rNorm < 0.48 ? 0.68 : 0.82) * (isDark ? 1 : 0.56)
          : 0.96;
        const depthAlpha = Math.min(
          1,
          cloud.alpha * cloudBoost * (0.76 + (p.depth + 1) * 0.22) * frontClarity
        );
        const puffR = cloud.sizeNorm * rx * depthScale;
        const tangentAngle = Math.atan2(Math.cos(a) * inclination, -Math.sin(a)) + roll;

        targetCtx.save();
        targetCtx.translate(p.x, p.y);
        targetCtx.rotate(tangentAngle);
        targetCtx.scale(cloud.stretch, 0.48);
        targetCtx.globalAlpha = depthAlpha;
        targetCtx.drawImage(atlas.clouds[cloud.colorIdx], -puffR, -puffR, puffR * 2, puffR * 2);
        targetCtx.restore();
      }

      // Additive starlight glow on Back (Dark Mode) and strictly additive ('lighter') on Front
      const backLightBlend: GlobalCompositeOperation = isDark ? 'lighter' : 'source-over';
      backCtx.globalAlpha = 1;
      frontCtx.globalAlpha = 1;
      backCtx.globalCompositeOperation = backLightBlend;
      frontCtx.globalCompositeOperation = 'lighter';

      // ================================================================
      // PASS 3 (BACK depth <= 0, FRONT depth > 0): Silky Tapered Spiral Plasma Ribbons
      // ================================================================
      for (let arm = 0; arm < ARM_COUNT; arm++) {
        const isPrimary = arm % 2 === 0;
        const armOffset = (arm * Math.PI * 2) / ARM_COUNT + (isPrimary ? 0 : 0.22);
        const rEnd = isPrimary ? 0.88 : 0.8;

        for (let s = 0; s < filamentSteps - 1; s++) {
          const t0 = s / (filamentSteps - 1);
          const t1 = (s + 1) / (filamentSteps - 1);
          const r0 = lerp(0.18, rEnd, t0);
          const r1 = lerp(0.18, rEnd, t1);
          const a0 = armOffset + SPIRAL_TWIST * Math.log(r0 / SPIRAL_R0) + nebulaRot;
          const a1 = armOffset + SPIRAL_TWIST * Math.log(r1 / SPIRAL_R0) + nebulaRot;

          const p0 = project(a0, r0, 0, cx, cy, rx, ry, cosR, sinR);
          const p1 = project(a1, r1, 0, cx, cy, rx, ry, cosR, sinR);

          const midDepth = (p0.depth + p1.depth) * 0.5;
          const isFront = midDepth > 0;
          const targetCtx = isFront ? frontCtx : backCtx;

          const envelope = Math.pow(Math.sin(t0 * Math.PI), 1.15);
          const pulse = 0.72 + 0.28 * Math.sin(t0 * 7.5 - elapsed * 1.9 + arm * 1.7);
          const armGain = isPrimary ? 1 : 0.58;
          const depthBoost = isFront ? 0.94 + midDepth * 0.24 : 0.56 + (midDepth + 1) * 0.16;
          const frontLightScale = isFront && !isDark ? 0.64 : 1;
          const col = cosmicColorForRadius((r0 + r1) * 0.5, arm, 0, activePalette);

          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            envelope * pulse * armGain * depthBoost * frontLightScale * (isDark ? 0.14 : 0.11)
          })`;
          targetCtx.lineWidth = lerp(isPrimary ? 10.5 : 6.8, 2.0, t0);
          targetCtx.lineCap = 'butt';
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();

          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            envelope * pulse * armGain * depthBoost * frontLightScale * (isDark ? 0.4 : 0.3)
          })`;
          targetCtx.lineWidth = lerp(isPrimary ? 1.8 : 1.2, 0.45, t0);
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();
        }
      }

      // ================================================================
      // PASS 4 (BACK depth <= 0, FRONT depth > 0): Three Silky Shooting-Star Comets
      // ================================================================
      for (let c = 0; c < comets.length; c++) {
        const comet = comets[c];
        const headAngle = comet.angle + elapsed * comet.speed;
        const dir = comet.speed >= 0 ? -1 : 1;
        const cHead = isDark ? comet.colorHeadDark : comet.colorHeadLight;
        const cMid = isDark ? comet.colorMidDark : comet.colorMidLight;
        const cTail = isDark ? comet.colorTailDark : comet.colorTailLight;

        for (let s = 0; s < cometSegments; s++) {
          const f0 = s / cometSegments;
          const f1 = (s + 1) / cometSegments;
          const a0 = headAngle + dir * f0 * comet.tailArc;
          const a1 = headAngle + dir * f1 * comet.tailArc;

          const p0 = project(a0, comet.rNorm, comet.zNorm, cx, cy, rx, ry, cosR, sinR);
          const p1 = project(a1, comet.rNorm, comet.zNorm, cx, cy, rx, ry, cosR, sinR);

          const isFront = (p0.depth + p1.depth) * 0.5 > 0;
          const targetCtx = isFront ? frontCtx : backCtx;
          const frontLightScale = isFront && !isDark ? 0.68 : 1;

          const fade = Math.pow(1 - f0, 2.2);
          const depthAtten = isFront ? 1.0 : 0.56 + (p0.depth + 1) * 0.2;
          const col =
            f0 < 0.45
              ? lerpColor(cHead, cMid, f0 / 0.45)
              : lerpColor(cMid, cTail, (f0 - 0.45) / 0.55);

          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            fade * depthAtten * frontLightScale * (isDark ? 0.24 : 0.2)
          })`;
          targetCtx.lineWidth = comet.width * (2.6 * (1 - f0 * 0.65));
          targetCtx.lineCap = 'round';
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();

          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            fade * depthAtten * frontLightScale * (isDark ? 0.85 : 0.72)
          })`;
          targetCtx.lineWidth = Math.max(0.5, comet.width * (1 - f0 * 0.72));
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();
        }

        const headPos = project(
          headAngle,
          comet.rNorm,
          comet.zNorm,
          cx,
          cy,
          rx,
          ry,
          cosR,
          sinR
        );
        const headIsFront = headPos.depth > 0;
        const headCtx = headIsFront ? frontCtx : backCtx;
        const headScale = 0.82 + (headPos.depth + 1) * 0.18;
        const headBloomR = (4.6 + comet.width * 1.4) * headScale * (isDark ? 2.4 : 1.9);
        drawSpriteCentered(
          headCtx,
          atlas.flares[comet.colorHeadIdx],
          headPos.x,
          headPos.y,
          headBloomR,
          headIsFront ? (isDark ? 0.94 : 0.66) : 0.68
        );
        headCtx.globalAlpha = 1;
      }

      // ================================================================
      // PASS 5 (BACK depth <= 0, FRONT depth > 0): Multi-Scale Twinkling Galaxy Stars
      // Zero createRadialGradient calls per frame!
      // ================================================================
      const starDarkBoost = isDark ? 1.12 : 0.92;
      const flareBloomMul = isDark ? 2.4 : 1.9;
      const jewelBloomMul = isDark ? 3.2 : 2.3;

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const a = st.angle + elapsed * st.speed;
        const p = project(a, st.rNorm, st.zNorm, cx, cy, rx, ry, cosR, sinR);
        const isFront = p.depth > 0;
        const targetCtx = isFront ? frontCtx : backCtx;

        const twinkle = 0.6 + 0.4 * Math.sin(elapsed * st.twinkleFreq + st.twinklePhase);
        const depthScale = 0.78 + (p.depth + 1) * 0.2;
        const depthAlpha = isFront
          ? (0.9 + p.depth * 0.14) * (isDark ? 1 : 0.66)
          : 0.56 + (p.depth + 1) * 0.22;
        const alpha = Math.min(1, st.baseAlpha * twinkle * depthAlpha * starDarkBoost);

        if (st.kind === 'flare') {
          const bloomR = st.size * depthScale * 2.15 * flareBloomMul;
          drawSpriteCentered(targetCtx, atlas.flares[st.colorIdx], p.x, p.y, bloomR, alpha);
        } else if (st.kind === 'jewel') {
          const haloR = st.size * depthScale * jewelBloomMul;
          drawSpriteCentered(targetCtx, atlas.jewels[st.colorIdx], p.x, p.y, haloR, alpha);
        } else {
          const dotR = st.size * depthScale * 1.45;
          drawSpriteCentered(targetCtx, atlas.dots[st.colorIdx], p.x, p.y, dotR, alpha);
        }
      }

      backCtx.globalAlpha = 1;
      frontCtx.globalAlpha = 1;

      // ================================================================
      // PASS 6 (BACK + FRONT): 5 Orbiting App Satellites Driven by Shared (rx, ry, roll)
      // ================================================================
      const orbitCount = orbitCountRef.current;
      if (orbitCount > 0) {
        const orbitRNorm = 0.78;
        const orbitRx = rx * orbitRNorm;

        const speedMag = Math.abs(orbitVelocity);
        const warpBoost = Math.min(1, Math.max(0, (speedMag - 0.3) / 3.0));
        const wakeDir = orbitVelocity >= 0 ? -1 : 1;

        // Far half of orbital ring (depth <= 0) on Back Canvas
        backCtx.save();
        backCtx.translate(cx, cy);
        backCtx.rotate(roll);
        backCtx.scale(1, inclination);
        backCtx.beginPath();
        backCtx.arc(0, 0, orbitRx, Math.PI, Math.PI * 2);
        backCtx.strokeStyle = isDark
          ? `rgba(182, 152, 255, ${0.16 + warpBoost * 0.24})`
          : `rgba(128, 96, 212, ${0.14 + warpBoost * 0.2})`;
        backCtx.lineWidth = 1.1 + warpBoost * 0.9;
        backCtx.stroke();
        backCtx.restore();

        // Near half of orbital ring (depth > 0) on Front Canvas with additive glow
        frontCtx.save();
        frontCtx.translate(cx, cy);
        frontCtx.rotate(roll);
        frontCtx.scale(1, inclination);
        frontCtx.beginPath();
        frontCtx.arc(0, 0, orbitRx, 0, Math.PI);
        frontCtx.strokeStyle = isDark
          ? `rgba(255, 212, 152, ${0.26 + warpBoost * 0.34})`
          : `rgba(220, 148, 72, ${0.16 + warpBoost * 0.2})`;
        frontCtx.lineWidth = 1.25 + warpBoost * 1.1;
        frontCtx.stroke();
        frontCtx.restore();

        const wakeArc = 0.42 + warpBoost * 1.35;

        for (let i = 0; i < orbitCount; i++) {
          const baseOffset = (i * Math.PI * 2) / orbitCount;
          const a = baseOffset + orbitAngle;
          const pos = project(a, orbitRNorm, 0, cx, cy, rx, ry, cosR, sinR);
          const dx = pos.x - cx;
          const dy = pos.y - cy;
          const depth = pos.depth; // Math.sin(a): -1 (back) .. +1 (front)
          const isLockedThis = lockedSlotNow === i;

          const wakeCol = isLockedThis
            ? activePalette.gold
            : i % 3 === 0
              ? activePalette.gold
              : i % 3 === 1
                ? activePalette.violet
                : activePalette.cyan;
          const wakeAlphaGain = (isLockedThis ? 1.35 : 1) * (1 + warpBoost * 0.9);
          for (let s = 0; s < wakeSegments; s++) {
            const f0 = s / wakeSegments;
            const f1 = (s + 1) / wakeSegments;
            const wa0 = a + wakeDir * f0 * wakeArc;
            const wa1 = a + wakeDir * f1 * wakeArc;
            const wp0 = project(wa0, orbitRNorm, 0, cx, cy, rx, ry, cosR, sinR);
            const wp1 = project(wa1, orbitRNorm, 0, cx, cy, rx, ry, cosR, sinR);
            const isFrontSeg = (wp0.depth + wp1.depth) * 0.5 > 0;
            const segCtx = isFrontSeg ? frontCtx : backCtx;
            const fade = Math.pow(1 - f0, 2.0);
            const atten = isFrontSeg ? (isDark ? 0.88 : 0.6) : 0.48;
            segCtx.strokeStyle = `rgba(${wakeCol.r}, ${wakeCol.g}, ${wakeCol.b}, ${Math.min(
              0.95,
              fade * atten * (isDark ? 0.52 : 0.4) * wakeAlphaGain
            )})`;
            segCtx.lineWidth = Math.max(0.6, (2.2 + warpBoost * 2.1) * (1 - f0 * 0.72));
            segCtx.lineCap = 'round';
            segCtx.beginPath();
            segCtx.moveTo(wp0.x, wp0.y);
            segCtx.lineTo(wp1.x, wp1.y);
            segCtx.stroke();
          }

          if (isLockedThis && depth > 0.35) {
            const pulse = 0.88 + 0.12 * Math.sin(elapsed * 3.2);
            const spotR = 64 * pulse;
            frontCtx.globalAlpha = isDark ? 1 : 0.65;
            frontCtx.drawImage(atlas.spotGlow, pos.x - spotR, pos.y - spotR, spotR * 2, spotR * 2);
            frontCtx.globalAlpha = 1;
          }

          const el = orbitItemRefs.current[i];
          if (el) {
            // True 3D Orbital Depth interpolation driven by depth = Math.sin(angle) (-1 back .. +1 front)
            const depthT = (depth + 1) * 0.5;
            const scale = lerp(0.72, 1.1, depthT);
            const isHoveredThis = hoveredSlotRef.current === i;
            const baseOpacity = lerp(0.6, 1.0, depthT);
            const opacity = isLockedThis || isHoveredThis ? 1 : baseOpacity;
            // Switch cleanly behind center hub (z-[10]) when depth < 0 and in front of hub & front canvas (z-[20]) when depth > 0
            const zLayer = depth < 0 ? (isHoveredThis ? 8 : 5) : isLockedThis ? 26 : isHoveredThis ? 25 : 24;
            // Counter-scale tooltip pill so back-orbit labels stay >= 0.94 visual scale (crisp and legible)
            const targetPillScale = Math.max(0.94, Math.min(1.0, scale));
            const invScale = targetPillScale / scale;

            el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            el.style.setProperty('--inv-scale', invScale.toFixed(4));
            el.style.opacity = opacity.toFixed(3);
            el.style.zIndex = String(zLayer);
          }
        }

        if (arrivalBurst) {
          const pFront = project(
            FRONT_ANGLE,
            orbitRNorm,
            0,
            cx,
            cy,
            rx,
            ry,
            cosR,
            sinR
          );
          const progress = Math.min(1, arrivalBurst.age / arrivalBurst.duration);
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const fadeOut = Math.pow(1 - progress, 1.6);

          const ringR1 = 22 + easeOut * 88;
          frontCtx.strokeStyle = isDark
            ? `rgba(255, 218, 146, ${fadeOut * 0.72})`
            : `rgba(232, 158, 68, ${fadeOut * 0.45})`;
          frontCtx.lineWidth = Math.max(0.8, 2.4 * (1 - progress));
          frontCtx.beginPath();
          frontCtx.arc(pFront.x, pFront.y, ringR1, 0, Math.PI * 2);
          frontCtx.stroke();

          if (progress > 0.08) {
            const p2 = Math.min(1, (progress - 0.08) / 0.92);
            const e2 = 1 - Math.pow(1 - p2, 3);
            const f2 = Math.pow(1 - p2, 1.7);
            const ringR2 = 16 + e2 * 64;
            frontCtx.strokeStyle = isDark
              ? `rgba(154, 124, 255, ${f2 * 0.62})`
              : `rgba(118, 72, 224, ${f2 * 0.38})`;
            frontCtx.lineWidth = Math.max(0.6, 1.7 * (1 - p2));
            frontCtx.beginPath();
            frontCtx.arc(pFront.x, pFront.y, ringR2, 0, Math.PI * 2);
            frontCtx.stroke();
          }

          for (let k = 0; k < arrivalBurst.sparks.length; k++) {
            const sp = arrivalBurst.sparks[k];
            const dist = easeOut * sp.speed;
            const sx = pFront.x + Math.cos(sp.angle) * dist;
            const sy = pFront.y + Math.sin(sp.angle) * dist * 0.72;
            const sparkAlpha = fadeOut * (isDark ? 0.95 : 0.65);
            if (k % 4 === 0) {
              const r = sp.size * (1.8 - progress * 0.9) * flareBloomMul;
              drawSpriteCentered(frontCtx, atlas.flares[sp.colorIdx], sx, sy, r, sparkAlpha);
            } else {
              const r = Math.max(0.9, sp.size * (1 - progress * 0.55) * 1.45);
              drawSpriteCentered(frontCtx, atlas.dots[sp.colorIdx], sx, sy, r, sparkAlpha * 0.95);
            }
          }
          frontCtx.globalAlpha = 1;
        }
      }

      if (!prefersReduced && !document.hidden && !pausedRef.current && inView) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
        isLoopRunning = false;
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isLoopRunning = false;
    };

    const startLoop = () => {
      if (
        isLoopRunning ||
        prefersReduced ||
        document.hidden ||
        pausedRef.current ||
        !inView
      ) {
        return;
      }
      isLoopRunning = true;
      const now = performance.now();
      lastTime = now;
      lastSampleNow = now;
      fpsSampleTime = 0;
      fpsSampleFrames = 0;
      rafId = requestAnimationFrame(renderFrame);
    };

    const syncLoopState = () => {
      if (document.hidden || pausedRef.current || !inView) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    let io: IntersectionObserver | null = null;
    const containerEl = stageContainerRef.current;
    if (containerEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          inView = entry.isIntersecting;
          syncLoopState();
        },
        { threshold: 0 }
      );
      io.observe(containerEl);
    }

    loopSyncRef.current = syncLoopState;
    document.addEventListener('visibilitychange', syncLoopState);

    if (prefersReduced) {
      renderFrame(performance.now());
    } else if (document.hidden || pausedRef.current || !inView) {
      // Draw initial static frame while paused so layout stays populated
      renderFrame(performance.now());
    } else {
      startLoop();
    }

    return () => {
      loopSyncRef.current = null;
      stopLoop();
      document.removeEventListener('visibilitychange', syncLoopState);
      io?.disconnect();
      ro.disconnect();
    };
  }, [prefersReduced, pointerRef, seedKey, prefersReduced ? theme : null]);

  // Ultra-smooth radial edge fade so the galaxy dissolves invisibly into deep space (zero box edge)
  const canvasMaskStyle = {
    WebkitMaskImage:
      'radial-gradient(ellipse 49% 48% at 50% 50%, black 52%, rgba(0,0,0,0.72) 74%, transparent 98%)',
    maskImage:
      'radial-gradient(ellipse 49% 48% at 50% 50%, black 52%, rgba(0,0,0,0.72) 74%, transparent 98%)',
  };

  return (
    <div
      ref={stageContainerRef}
      className={`relative isolate select-none ${
        className ?? 'mx-auto h-[clamp(290px,49vh,470px)] w-full max-w-[980px]'
      }`}
    >
      {/* BACK GALAXY LAYER (Exact Full-Stage Canvas: cx = width/2, cy = height/2, depth <= 0) */}
      <div
        aria-hidden="true"
        style={canvasMaskStyle}
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <canvas ref={backCanvasRef} className="block h-full w-full" />
      </div>

      {/* CENTER HUB LAYER (Locked to Exact Stage Center: left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2) */}
      <div className="absolute left-1/2 top-1/2 z-[10] -translate-x-1/2 -translate-y-1/2">
        {children}
      </div>

      {/* FRONT GALAXY LAYER (Exact Full-Stage Canvas: cx = width/2, cy = height/2, depth > 0 additive glow) */}
      <div
        aria-hidden="true"
        style={canvasMaskStyle}
        className="pointer-events-none absolute inset-0 z-[20]"
      >
        <canvas ref={frontCanvasRef} className="block h-full w-full" />
      </div>

      {/* 5 ORBITING APPLICATION SATELLITES (Shared Ellipse Radii + 3D Depth-Sorted Ring Around Center Hub) */}
      {orbitEntries.map(({ product: item, productIndex }, slotIdx) => {
        const isLockedFront = selectedIndex === productIndex;
        const isHighlighted = activeIndex === productIndex;
        const isHovered = hoveredOrbitIdx === slotIdx;
        const isUploaded = isUploadedAssetUrl(item.icon);
        const palette = getIconPalette(item.icon);
        return (
          <button
            key={item.id}
            ref={(node) => {
              orbitItemRefs.current[slotIdx] = node;
            }}
            type="button"
            aria-label={`Open ${item.name}`}
            aria-pressed={isLockedFront}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrbitIndex?.(productIndex);
            }}
            onPointerEnter={() => {
              orbitPausedRef.current = true;
              hoveredSlotRef.current = slotIdx;
              setHoveredOrbitIdx(slotIdx);
              onHoverOrbitIndex?.(productIndex);
            }}
            onPointerLeave={() => {
              orbitPausedRef.current = false;
              hoveredSlotRef.current = null;
              setHoveredOrbitIdx(null);
              onHoverOrbitIndex?.(null);
            }}
            onFocus={() => {
              orbitPausedRef.current = true;
              hoveredSlotRef.current = slotIdx;
              setHoveredOrbitIdx(slotIdx);
              onHoverOrbitIndex?.(productIndex);
            }}
            onBlur={() => {
              orbitPausedRef.current = false;
              hoveredSlotRef.current = null;
              setHoveredOrbitIdx(null);
              onHoverOrbitIndex?.(null);
            }}
            style={{
              left: '50%',
              top: '50%',
              transformOrigin: 'center center',
              willChange: paused ? 'auto' : 'transform, opacity',
            }}
            className="group/orb absolute -ml-[26px] -mt-[26px] flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-[24%] focus:outline-none sm:-ml-[32px] sm:-mt-[32px] sm:h-[64px] sm:w-[64px]"
          >
            {/* Soft Restrained Orbital Planet Aura (~40% dialed back for low-glare glass harmony) */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-3 rounded-full blur-md transition-opacity duration-300 ${
                isLockedFront ? 'opacity-55' : isHovered || isHighlighted ? 'opacity-48' : 'opacity-22'
              }`}
              style={{
                background: isLockedFront
                  ? 'radial-gradient(circle, rgba(255, 218, 146, 0.56) 0%, rgba(164, 114, 255, 0.28) 52%, transparent 76%)'
                  : `radial-gradient(circle, ${isUploaded ? 'rgba(164, 124, 255, 0.28)' : palette.glowColor} 0%, rgba(88, 184, 255, 0.1) 58%, transparent 78%)`,
              }}
            />

            {/* Spinning Prismatic Cosmic Energy Ring when Whipped to Front Spotlight */}
            {isLockedFront && (
              <span
                aria-hidden="true"
                className="orbital-spin pointer-events-none absolute -inset-[5px] rounded-[28%] opacity-75"
                style={{
                  animationDuration: '3.6s',
                  animationPlayState: paused ? 'paused' : 'running',
                  padding: '2px',
                  background:
                    'conic-gradient(from 0deg, #FFD88A, #F884BA, #9870FF, #76E4FF, #FFD88A)',
                  WebkitMask:
                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              />
            )}

            {/* Sculpted Obsidian-Glass Satellite Squircle matching Center Core */}
            <span
              className="relative flex h-full w-full items-center justify-center rounded-[24%] p-[1.5px] transition-transform duration-200 group-hover/orb:scale-110 group-active/orb:scale-95"
              style={{
                background: isLockedFront
                  ? 'linear-gradient(148deg, #FFFDF8 0%, #FFD68A 38%, #A67EFF 72%, #76E4FF 100%)'
                  : 'linear-gradient(148deg, rgba(255, 250, 240, 0.88) 0%, rgba(164, 124, 255, 0.44) 50%, rgba(232, 186, 126, 0.65) 100%)',
                boxShadow: isLockedFront
                  ? '0 14px 32px -6px rgba(10, 8, 22, 0.72), 0 0 24px -2px rgba(255, 214, 138, 0.5), 0 0 16px -2px rgba(152, 112, 255, 0.45)'
                  : '0 10px 22px -6px rgba(10, 8, 22, 0.55), 0 0 16px -4px rgba(142, 102, 255, 0.3)',
              }}
            >
              <span
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[22%] border border-white/15"
                style={
                  isUploaded
                    ? undefined
                    : {
                        background: palette.gradient,
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 252, 245, 0.36), inset 0 -2px 5px rgba(0, 0, 0, 0.42)',
                      }
                }
              >
                {!isUploaded && (
                  <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(138deg,rgba(255,250,240,0.2)_0%,transparent_54%,rgba(232,186,126,0.08)_100%)]" />
                )}
                <ProductAppGlyph
                  iconId={item.icon}
                  className="relative h-[58%] w-[58%]"
                />
              </span>
            </span>

            {/* Floating Spotlight Pill on Selection / Hover (counter-scaled via --inv-scale for crisp back-orbit legibility) */}
            <span
              style={{
                transformOrigin: 'top center',
                transform: `translateX(-50%) translateY(${
                  isLockedFront || isHovered || isHighlighted ? '0px' : '4px'
                }) scale(var(--inv-scale, 1))`,
              }}
              className={`pointer-events-none absolute left-1/2 top-[calc(100%+9px)] inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-tight shadow-md transition-[opacity,transform,border-color] duration-200 ${
                isLockedFront
                  ? 'border-[#E8C996]/60 bg-white/95 text-[color:var(--ink)] opacity-100 shadow-[0_6px_18px_-4px_rgba(232,186,126,0.45)] dark:bg-[#14172C]/95'
                  : isHovered || isHighlighted
                    ? 'border-[color:var(--line)] bg-white/95 text-[color:var(--tx)] opacity-100 dark:bg-[#111426]/95'
                    : 'border-[color:var(--line)] bg-white/95 text-[color:var(--tx)] opacity-0 dark:bg-[#111426]/95'
              }`}
            >
              <span>{item.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
