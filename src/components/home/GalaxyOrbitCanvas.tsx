import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import type { Product } from '../../types/product';
import { getGradient } from '../../data/products';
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
  /** Called when an orbiting app satellite is clicked */
  onSelectOrbitIndex?: (index: number) => void;
  /** Called when an orbiting app satellite is hovered */
  onHoverOrbitIndex?: (index: number | null) => void;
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
    colorLight: RGB;
    colorDark: RGB;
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
  colorLight: RGB;
  colorDark: RGB;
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
  colorLight: RGB;
  colorDark: RGB;
  kind: 'dust' | 'pin' | 'jewel' | 'flare';
}

interface GalacticComet {
  rNorm: number;
  angle: number;
  speed: number;
  tailArc: number;
  zNorm: number;
  colorHeadLight: RGB;
  colorMidLight: RGB;
  colorTailLight: RGB;
  colorHeadDark: RGB;
  colorMidDark: RGB;
  colorTailDark: RGB;
  width: number;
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

function cosmicColorForRadius(
  rNorm: number,
  armIndex: number,
  jitter: number,
  palette: typeof LIGHT_PALETTE
): RGB {
  const t = Math.max(0, Math.min(1, (rNorm - 0.36) / 0.56 + jitter * 0.14));
  if (armIndex % 2 === 0) {
    // Primary grand-design arm: warm golden core -> rose-magenta -> cosmic violet -> ice sapphire
    if (t < 0.28) return lerpColor(palette.gold, palette.amberRose, t / 0.28);
    if (t < 0.62) return lerpColor(palette.amberRose, palette.violet, (t - 0.28) / 0.34);
    return lerpColor(palette.violet, palette.sapphire, (t - 0.62) / 0.38);
  }
  // Secondary braided arm: champagne-gold -> luminous violet -> indigo -> cyan starlight
  if (t < 0.24) return lerpColor(palette.gold, palette.magenta, t / 0.24);
  if (t < 0.58) return lerpColor(palette.magenta, palette.indigo, (t - 0.24) / 0.34);
  return lerpColor(palette.indigo, palette.cyan, (t - 0.58) / 0.42);
}

/**
 * Grand-Design Dual-Layer 3D Spiral Galaxy Stage:
 * - Organic 4-arm logarithmic spiral galaxy (2 primary arms + 2 gossamer counter-arms)
 *   rendered with soft volumetric star-forming dust clouds, silky tapered plasma ribbons,
 *   1,050+ multi-scale pinpoint & diffraction-spike stars, and 3 delicate shooting-star comets.
 * - Zero rigid wireframe ovals and zero visible canvas boundary clipping.
 * - Splits every element cleanly by true 3D depth (sin(angle) < 0 -> BACK canvas z-[1],
 *   sin(angle) >= 0 -> FRONT canvas z-[20]) so the 3D spinning icon sits inside the luminous heart.
 */
export function GalaxyOrbitStage({
  pointerRef,
  seedKey = 'v-software',
  orbitProducts = [],
  activeIndex = null,
  selectedIndex = null,
  onSelectOrbitIndex,
  onHoverOrbitIndex,
  children,
}: GalaxyOrbitStageProps) {
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const orbitItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const orbitPausedRef = useRef(false);
  const orbitCountRef = useRef(0);
  const lockedSlotRef = useRef<number | null>(null);
  const burstSignalRef = useRef(0);
  const prevSelectedProductRef = useRef<number | null>(null);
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

  useEffect(() => {
    const backCanvas = backCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    if (!backCanvas || !frontCanvas) return;

    const backCtx = backCanvas.getContext('2d');
    const frontCtx = frontCanvas.getContext('2d');
    if (!backCtx || !frontCtx) return;

    const rng = createRng(hashSeed(seedKey) ^ 0x9e3779b9);

    // 2 primary grand-design spiral arms + 2 delicate braided secondary arms
    const ARM_COUNT = 4;
    const SPIRAL_TWIST = 3.15;
    const SPIRAL_R0 = 0.23;

    // 1. Soft organic volumetric nebula clouds sweeping behind & across the recessed icon
    const nebulaClouds: NebulaCloud[] = [];
    for (let arm = 0; arm < ARM_COUNT; arm++) {
      const isPrimary = arm % 2 === 0;
      const armOffset = (arm * Math.PI * 2) / ARM_COUNT + (isPrimary ? 0 : 0.22);
      const count = isPrimary ? 30 : 20;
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
          colorLight: cosmicColorForRadius(rNorm, arm, jitter, LIGHT_PALETTE),
          colorDark: cosmicColorForRadius(rNorm, arm, jitter, DARK_PALETTE),
          zNorm: gaussianRand(rng) * 0.018,
          speedMul: 0.92 + rng() * 0.16,
        });
      }
    }

    // 2. 1,100 multi-scale astronomical stars (including foreground dust passing across the recessed icon)
    const stars: GalaxyStar[] = [];
    const TOTAL_STARS = 1100;
    for (let i = 0; i < TOTAL_STARS; i++) {
      const isArmStar = i < 800;
      const isCoreCluster = !isArmStar && i < 940;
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
        // Luminous inner star-cluster & foreground stardust enveloping the recessed icon
        rNorm = lerp(0.18, 0.54, Math.pow(rng(), 0.74));
        angle = rng() * Math.PI * 2;
        zNorm = gaussianRand(rng) * 0.046;
      } else {
        // Outer halo field stars tapering smoothly into deep space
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
      const baseLight = cosmicColorForRadius(rNorm, arm, jitter, LIGHT_PALETTE);
      const baseDark = cosmicColorForRadius(rNorm, arm, jitter, DARK_PALETTE);

      const ivoryMixLight = kind === 'flare' ? 0.3 : kind === 'jewel' ? 0.22 : 0.12;
      const ivoryMixDark = kind === 'flare' ? 0.58 : kind === 'jewel' ? 0.46 : 0.35;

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
        colorLight: lerpColor(baseLight, LIGHT_PALETTE.ivory, ivoryMixLight),
        colorDark: lerpColor(baseDark, DARK_PALETTE.ivory, ivoryMixDark),
        kind,
      });
    }

    // 3. Three silky gossamer shooting-star comets (inner comet sweeps clearly across the front of the recessed icon!)
    const comets: GalacticComet[] = [
      {
        rNorm: 0.32,
        angle: 0.65,
        speed: 0.48,
        tailArc: 1.65,
        zNorm: 0.012,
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

    const resize = () => {
      width = Math.max(1, backCanvas.clientWidth || backCanvas.offsetWidth);
      height = Math.max(1, backCanvas.clientHeight || backCanvas.offsetHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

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
    let lastTime = performance.now();
    let elapsed = 0;
    let nebulaRot = 0;
    let orbitAngle = 0.35;
    let orbitVelocity = 0.24;
    let lastBurstSignal = burstSignalRef.current;
    let pendingArrivalBurst = false;
    let arrivalBurst: ArrivalBurst | null = null;
    let smoothPx = 0;
    let smoothPy = 0;

    const spawnArrivalBurst = () => {
      const paletteL = [
        LIGHT_PALETTE.gold,
        LIGHT_PALETTE.amberRose,
        LIGHT_PALETTE.violet,
        LIGHT_PALETTE.cyan,
      ];
      const paletteD = [
        DARK_PALETTE.gold,
        DARK_PALETTE.amberRose,
        DARK_PALETTE.violet,
        DARK_PALETTE.cyan,
      ];
      const sparks = Array.from({ length: 28 }, (_, idx) => ({
        angle: (idx / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
        speed: 48 + Math.random() * 96,
        size: 1.4 + Math.random() * 2.4,
        colorLight: paletteL[idx % paletteL.length],
        colorDark: paletteD[idx % paletteD.length],
      }));
      arrivalBurst = { age: 0, duration: 0.92, sparks };
    };

    const project = (
      angle: number,
      rNorm: number,
      zNorm: number,
      cx: number,
      cy: number,
      radiusX: number,
      inclination: number,
      cosR: number,
      sinR: number
    ) => {
      const r = rNorm * radiusX;
      const lx = Math.cos(angle) * r;
      const ly = Math.sin(angle) * r;
      const px = lx;
      const py = ly * inclination + zNorm * radiusX;
      return {
        x: cx + px * cosR - py * sinR,
        y: cy + px * sinR + py * cosR,
        depth: Math.sin(angle),
      };
    };

    // Delicate astronomical 4-point diffraction star-flare (JWST / Hubble style)
    const drawStarFlare = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      spikeR: number,
      color: RGB,
      alpha: number,
      isDark: boolean
    ) => {
      ctx.save();
      ctx.translate(x, y);

      // Soft airy bloom
      const bloomR = spikeR * (isDark ? 2.4 : 1.9);
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, bloomR);
      halo.addColorStop(
        0,
        `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * (isDark ? 0.55 : 0.42)})`
      );
      halo.addColorStop(
        0.4,
        `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * (isDark ? 0.16 : 0.1)})`
      );
      halo.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, bloomR, 0, Math.PI * 2);
      ctx.fill();

      // Razor-fine 4-point needle spikes
      const thin = Math.max(0.42, spikeR * 0.11);
      ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.92})`;
      ctx.beginPath();
      ctx.moveTo(0, -spikeR);
      ctx.quadraticCurveTo(thin, -thin, spikeR, 0);
      ctx.quadraticCurveTo(thin, thin, 0, spikeR);
      ctx.quadraticCurveTo(-thin, thin, -spikeR, 0);
      ctx.quadraticCurveTo(-thin, -thin, 0, -spikeR);
      ctx.closePath();
      ctx.fill();

      // Pinpoint white core
      ctx.fillStyle = `rgba(255, 254, 252, ${Math.min(1, alpha * 1.05)})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.75, spikeR * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const FRONT_ANGLE = Math.PI * 0.5;
      const orbitCountNow = orbitCountRef.current;
      const lockedSlotNow = lockedSlotRef.current;

      if (burstSignalRef.current !== lastBurstSignal) {
        lastBurstSignal = burstSignalRef.current;
        pendingArrivalBurst = true;
      }

      if (!prefersReduced) {
        elapsed += dt;

        if (lockedSlotNow !== null && orbitCountNow > 0) {
          // Shortest-arc athletic spring-whip to bring the clicked app immediately to the front spotlight
          const baseOffset = (lockedSlotNow * Math.PI * 2) / orbitCountNow;
          let err = (FRONT_ANGLE - (baseOffset + orbitAngle)) % (Math.PI * 2);
          if (err > Math.PI) err -= Math.PI * 2;
          if (err < -Math.PI) err += Math.PI * 2;

          const stiffness = 36;
          const damping = 8.4;
          orbitVelocity += (err * stiffness - orbitVelocity * damping) * dt;
          orbitAngle += orbitVelocity * dt;

          // Fire cosmic shockwave + sparkle burst the instant it whips into the front spotlight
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

        // Subtle kinetic galaxy swirl boost during high-speed whip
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

      const targetPx = prefersReduced ? 0 : pointerRef.current.x;
      const targetPy = prefersReduced ? 0 : pointerRef.current.y;
      smoothPx += (targetPx - smoothPx) * 0.065;
      smoothPy += (targetPy - smoothPy) * 0.065;

      backCtx.globalCompositeOperation = 'source-over';
      frontCtx.globalCompositeOperation = 'source-over';
      backCtx.clearRect(0, 0, width, height);
      frontCtx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radiusX = Math.min(width * 0.44, height * 0.6);
      const inclination = 0.46 + smoothPy * 0.08;
      const roll = -0.1 + smoothPx * 0.07;
      const cosR = Math.cos(roll);
      const sinR = Math.sin(roll);

      // ================================================================
      // PASS 1 (BACK ONLY): Smooth Concentric Galactic Bulge & Starlight Mist
      // Drawn in 'source-over' first so soft alpha never bands or clips
      // ================================================================
      backCtx.save();
      backCtx.translate(cx, cy);
      backCtx.rotate(roll);
      backCtx.scale(1, inclination * 1.24);

      const outerMist = backCtx.createRadialGradient(0, 0, radiusX * 0.08, 0, 0, radiusX * 0.88);
      if (isDark) {
        outerMist.addColorStop(0, 'rgba(255, 214, 146, 0.28)');
        outerMist.addColorStop(0.22, 'rgba(222, 114, 198, 0.16)');
        outerMist.addColorStop(0.48, 'rgba(116, 86, 232, 0.11)');
        outerMist.addColorStop(0.76, 'rgba(58, 128, 224, 0.036)');
        outerMist.addColorStop(1, 'rgba(58, 128, 224, 0)');
      } else {
        outerMist.addColorStop(0, 'rgba(236, 168, 76, 0.2)');
        outerMist.addColorStop(0.24, 'rgba(204, 82, 162, 0.12)');
        outerMist.addColorStop(0.5, 'rgba(118, 74, 224, 0.085)');
        outerMist.addColorStop(0.78, 'rgba(42, 134, 224, 0.026)');
        outerMist.addColorStop(1, 'rgba(42, 134, 224, 0)');
      }
      backCtx.fillStyle = outerMist;
      backCtx.beginPath();
      backCtx.arc(0, 0, radiusX * 0.88, 0, Math.PI * 2);
      backCtx.fill();
      backCtx.restore();

      // Switch to subtle luminous compositing for organic arms & foreground atmospheric depth
      const starBlend: GlobalCompositeOperation = isDark ? 'screen' : 'source-over';
      backCtx.globalCompositeOperation = starBlend;
      frontCtx.globalCompositeOperation = starBlend;

      // PASS 1B (FRONT ONLY): Translucent foreground equatorial cosmic haze sweeping
      // across the front waist of the recessed icon so it sits undeniably deep inside the Galaxy
      frontCtx.save();
      frontCtx.translate(cx, cy);
      frontCtx.rotate(roll);
      const veilY = radiusX * inclination * 0.22;
      frontCtx.translate(0, veilY);
      frontCtx.scale(1, inclination * 0.64);
      const frontVeil = frontCtx.createRadialGradient(0, 0, 0, 0, 0, radiusX * 0.52);
      if (isDark) {
        frontVeil.addColorStop(0, 'rgba(255, 210, 158, 0.23)');
        frontVeil.addColorStop(0.36, 'rgba(182, 118, 255, 0.16)');
        frontVeil.addColorStop(0.72, 'rgba(88, 178, 255, 0.07)');
        frontVeil.addColorStop(1, 'rgba(88, 178, 255, 0)');
      } else {
        frontVeil.addColorStop(0, 'rgba(255, 248, 238, 0.28)');
        frontVeil.addColorStop(0.42, 'rgba(162, 116, 236, 0.14)');
        frontVeil.addColorStop(0.76, 'rgba(66, 148, 232, 0.055)');
        frontVeil.addColorStop(1, 'rgba(66, 148, 232, 0)');
      }
      frontCtx.fillStyle = frontVeil;
      frontCtx.beginPath();
      frontCtx.arc(0, 0, radiusX * 0.52, 0, Math.PI * 2);
      frontCtx.fill();
      frontCtx.restore();

      // ================================================================
      // PASS 2 (BACK + FRONT): Soft Volumetric 4-Arm Nebula Dust Clouds
      // Foreground clouds visibly embrace the lower-mid front plane of the recessed icon
      // ================================================================
      const cloudBoost = isDark ? 1.15 : 1.04;
      for (let i = 0; i < nebulaClouds.length; i++) {
        const cloud = nebulaClouds[i];
        const a = cloud.baseAngle + nebulaRot * cloud.speedMul;
        const p = project(a, cloud.rNorm, cloud.zNorm, cx, cy, radiusX, inclination, cosR, sinR);
        const isFront = p.depth >= 0;
        const targetCtx = isFront ? frontCtx : backCtx;
        const col = isDark ? cloud.colorDark : cloud.colorLight;

        const depthScale = 0.86 + (p.depth + 1) * 0.15;
        const frontClarity = isFront && cloud.rNorm < 0.48 ? 0.86 : 0.96;
        const depthAlpha =
          cloud.alpha * cloudBoost * (0.76 + (p.depth + 1) * 0.22) * frontClarity;
        const puffR = cloud.sizeNorm * radiusX * depthScale;
        const tangentAngle = a + Math.PI * 0.5 + roll;

        targetCtx.save();
        targetCtx.translate(p.x, p.y);
        targetCtx.rotate(tangentAngle);
        targetCtx.scale(cloud.stretch, 0.48);

        const grad = targetCtx.createRadialGradient(0, 0, 0, 0, 0, puffR);
        grad.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, ${depthAlpha})`);
        grad.addColorStop(0.45, `rgba(${col.r}, ${col.g}, ${col.b}, ${depthAlpha * 0.46})`);
        grad.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);

        targetCtx.fillStyle = grad;
        targetCtx.beginPath();
        targetCtx.arc(0, 0, puffR, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.restore();
      }

      // Additive starlight glow for filaments, comets, and stars in Dark Mode
      const lightBlend: GlobalCompositeOperation = isDark ? 'lighter' : 'source-over';
      backCtx.globalCompositeOperation = lightBlend;
      frontCtx.globalCompositeOperation = lightBlend;

      // ================================================================
      // PASS 3 (BACK + FRONT): Silky Tapered Spiral Plasma Ribbons (wrapping behind & in front)
      // ================================================================
      const filamentSteps = 56;
      for (let arm = 0; arm < ARM_COUNT; arm++) {
        const isPrimary = arm % 2 === 0;
        const armOffset = (arm * Math.PI * 2) / ARM_COUNT + (isPrimary ? 0 : 0.22);
        const rEnd = isPrimary ? 0.88 : 0.8;

        for (let s = 0; s < filamentSteps - 1; s++) {
          const t0 = s / (filamentSteps - 1);
          const t1 = (s + 1) / (filamentSteps - 1);
          const r0 = lerp(0.25, rEnd, t0);
          const r1 = lerp(0.25, rEnd, t1);
          const a0 = armOffset + SPIRAL_TWIST * Math.log(r0 / SPIRAL_R0) + nebulaRot;
          const a1 = armOffset + SPIRAL_TWIST * Math.log(r1 / SPIRAL_R0) + nebulaRot;

          const p0 = project(a0, r0, 0, cx, cy, radiusX, inclination, cosR, sinR);
          const p1 = project(a1, r1, 0, cx, cy, radiusX, inclination, cosR, sinR);

          const isFront = (p0.depth + p1.depth) * 0.5 >= 0;
          const targetCtx = isFront ? frontCtx : backCtx;

          const envelope = Math.pow(Math.sin(t0 * Math.PI), 1.15);
          const pulse = 0.72 + 0.28 * Math.sin(t0 * 7.5 - elapsed * 1.9 + arm * 1.7);
          const armGain = isPrimary ? 1 : 0.58;
          const depthBoost = isFront ? 1.0 + p0.depth * 0.26 : 0.56 + (p0.depth + 1) * 0.16;
          const col = cosmicColorForRadius((r0 + r1) * 0.5, arm, 0, activePalette);

          // Wide dreamy plasma veil
          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            envelope * pulse * armGain * depthBoost * (isDark ? 0.15 : 0.12)
          })`;
          targetCtx.lineWidth = lerp(isPrimary ? 10.5 : 6.8, 2.0, t0);
          targetCtx.lineCap = 'round';
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();

          // Gossamer silk highlight spine
          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            envelope * pulse * armGain * depthBoost * (isDark ? 0.42 : 0.32)
          })`;
          targetCtx.lineWidth = lerp(isPrimary ? 1.8 : 1.2, 0.45, t0);
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();
        }
      }

      // ================================================================
      // PASS 4 (BACK + FRONT): Three Silky Shooting-Star Comets
      // ================================================================
      for (let c = 0; c < comets.length; c++) {
        const comet = comets[c];
        const headAngle = comet.angle + elapsed * comet.speed;
        const dir = comet.speed >= 0 ? -1 : 1;
        const segments = 36;
        const cHead = isDark ? comet.colorHeadDark : comet.colorHeadLight;
        const cMid = isDark ? comet.colorMidDark : comet.colorMidLight;
        const cTail = isDark ? comet.colorTailDark : comet.colorTailLight;

        for (let s = 0; s < segments; s++) {
          const f0 = s / segments;
          const f1 = (s + 1) / segments;
          const a0 = headAngle + dir * f0 * comet.tailArc;
          const a1 = headAngle + dir * f1 * comet.tailArc;

          const p0 = project(a0, comet.rNorm, comet.zNorm, cx, cy, radiusX, inclination, cosR, sinR);
          const p1 = project(a1, comet.rNorm, comet.zNorm, cx, cy, radiusX, inclination, cosR, sinR);

          const isFront = (p0.depth + p1.depth) * 0.5 >= 0;
          const targetCtx = isFront ? frontCtx : backCtx;

          const fade = Math.pow(1 - f0, 2.2);
          const depthAtten = isFront ? 1.0 : 0.56 + (p0.depth + 1) * 0.2;
          const col =
            f0 < 0.45
              ? lerpColor(cHead, cMid, f0 / 0.45)
              : lerpColor(cMid, cTail, (f0 - 0.45) / 0.55);

          // Soft atmospheric coma trail
          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            fade * depthAtten * (isDark ? 0.24 : 0.2)
          })`;
          targetCtx.lineWidth = comet.width * (2.6 * (1 - f0 * 0.65));
          targetCtx.lineCap = 'round';
          targetCtx.beginPath();
          targetCtx.moveTo(p0.x, p0.y);
          targetCtx.lineTo(p1.x, p1.y);
          targetCtx.stroke();

          // Crisp luminous filament core
          targetCtx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${
            fade * depthAtten * (isDark ? 0.85 : 0.72)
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
          radiusX,
          inclination,
          cosR,
          sinR
        );
        const headIsFront = headPos.depth >= 0;
        const headCtx = headIsFront ? frontCtx : backCtx;
        const headScale = 0.82 + (headPos.depth + 1) * 0.18;
        drawStarFlare(
          headCtx,
          headPos.x,
          headPos.y,
          (4.6 + comet.width * 1.4) * headScale,
          cHead,
          headIsFront ? (isDark ? 0.96 : 0.86) : 0.68,
          isDark
        );
      }

      // ================================================================
      // PASS 5 (BACK + FRONT): 1,050 Multi-Scale Twinkling Galaxy Stars
      // ================================================================
      const starDarkBoost = isDark ? 1.12 : 0.92;
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const a = st.angle + elapsed * st.speed;
        const p = project(a, st.rNorm, st.zNorm, cx, cy, radiusX, inclination, cosR, sinR);
        const isFront = p.depth >= 0;
        const targetCtx = isFront ? frontCtx : backCtx;
        const col = isDark ? st.colorDark : st.colorLight;

        const twinkle =
          0.6 + 0.4 * Math.sin(elapsed * st.twinkleFreq + st.twinklePhase);
        const depthScale = 0.78 + (p.depth + 1) * 0.2;
        const depthAlpha = isFront ? 0.92 + p.depth * 0.14 : 0.56 + (p.depth + 1) * 0.22;
        const alpha = Math.min(1, st.baseAlpha * twinkle * depthAlpha * starDarkBoost);

        if (st.kind === 'flare') {
          drawStarFlare(
            targetCtx,
            p.x,
            p.y,
            st.size * depthScale * 2.15,
            col,
            alpha,
            isDark
          );
        } else if (st.kind === 'jewel') {
          const r = st.size * depthScale;
          const halo = targetCtx.createRadialGradient(
            p.x,
            p.y,
            0,
            p.x,
            p.y,
            r * (isDark ? 3.2 : 2.3)
          );
          halo.addColorStop(
            0,
            `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha * (isDark ? 0.72 : 0.55)})`
          );
          halo.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
          targetCtx.fillStyle = halo;
          targetCtx.beginPath();
          targetCtx.arc(p.x, p.y, r * (isDark ? 3.2 : 2.3), 0, Math.PI * 2);
          targetCtx.fill();

          targetCtx.fillStyle = `rgba(255, 254, 250, ${Math.min(1, alpha * 1.05)})`;
          targetCtx.beginPath();
          targetCtx.arc(p.x, p.y, Math.max(0.55, r * 0.52), 0, Math.PI * 2);
          targetCtx.fill();
        } else {
          targetCtx.fillStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`;
          targetCtx.beginPath();
          targetCtx.arc(p.x, p.y, st.size * depthScale, 0, Math.PI * 2);
          targetCtx.fill();
        }
      }

      // ================================================================
      // PASS 6 (BACK + FRONT): 5 Orbiting App Satellites + Warp Wakes + Arrival Shockwave
      // Driven in exact lockstep with the Galaxy 3D plane (inclination, roll, pointer tilt)
      // ================================================================
      const orbitCount = orbitCountRef.current;
      if (orbitCount > 0) {
        const viewportMaxR = Math.max(122, window.innerWidth * 0.37);
        const orbitRadiusPx = Math.min(radiusX * 0.71, viewportMaxR);
        const orbitRNorm = radiusX > 0 ? orbitRadiusPx / radiusX : 0.71;

        const speedMag = Math.abs(orbitVelocity);
        const warpBoost = Math.min(1, Math.max(0, (speedMag - 0.3) / 3.0));
        const wakeDir = orbitVelocity >= 0 ? -1 : 1;

        // Whisper-delicate starlight guide shimmer along the 5-app orbital ring (brightens during warp whip!)
        backCtx.save();
        backCtx.translate(cx, cy);
        backCtx.rotate(roll);
        backCtx.scale(1, inclination);
        backCtx.beginPath();
        backCtx.arc(0, 0, orbitRadiusPx, Math.PI, Math.PI * 2);
        backCtx.strokeStyle = isDark
          ? `rgba(182, 152, 255, ${0.16 + warpBoost * 0.24})`
          : `rgba(128, 96, 212, ${0.14 + warpBoost * 0.2})`;
        backCtx.lineWidth = 1.1 + warpBoost * 0.9;
        backCtx.stroke();
        backCtx.restore();

        frontCtx.save();
        frontCtx.translate(cx, cy);
        frontCtx.rotate(roll);
        frontCtx.scale(1, inclination);
        frontCtx.beginPath();
        frontCtx.arc(0, 0, orbitRadiusPx, 0, Math.PI);
        frontCtx.strokeStyle = isDark
          ? `rgba(255, 212, 152, ${0.26 + warpBoost * 0.34})`
          : `rgba(220, 148, 72, ${0.22 + warpBoost * 0.26})`;
        frontCtx.lineWidth = 1.25 + warpBoost * 1.1;
        frontCtx.stroke();
        frontCtx.restore();

        const wakeSegments = 20;
        const wakeArc = 0.42 + warpBoost * 1.35;

        for (let i = 0; i < orbitCount; i++) {
          const baseOffset = (i * Math.PI * 2) / orbitCount;
          const a = baseOffset + orbitAngle;
          const pos = project(a, orbitRNorm, 0, cx, cy, radiusX, inclination, cosR, sinR);
          const dx = pos.x - cx;
          const dy = pos.y - cy;
          const depth = pos.depth; // -1 (far back behind center V) .. +1 (near front)
          const isLockedThis = lockedSlotNow === i;

          // Dynamic luminous warp slipstream trailing behind each orbiting app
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
            const wp0 = project(wa0, orbitRNorm, 0, cx, cy, radiusX, inclination, cosR, sinR);
            const wp1 = project(wa1, orbitRNorm, 0, cx, cy, radiusX, inclination, cosR, sinR);
            const isFrontSeg = (wp0.depth + wp1.depth) * 0.5 >= 0;
            const segCtx = isFrontSeg ? frontCtx : backCtx;
            const fade = Math.pow(1 - f0, 2.0);
            const atten = isFrontSeg ? 0.88 : 0.48;
            segCtx.strokeStyle = `rgba(${wakeCol.r}, ${wakeCol.g}, ${wakeCol.b}, ${Math.min(
              0.95,
              fade * atten * (isDark ? 0.52 : 0.4) * wakeAlphaGain
            )})`;
            segCtx.lineWidth = Math.max(
              0.6,
              (2.2 + warpBoost * 2.1) * (1 - f0 * 0.72)
            );
            segCtx.lineCap = 'round';
            segCtx.beginPath();
            segCtx.moveTo(wp0.x, wp0.y);
            segCtx.lineTo(wp1.x, wp1.y);
            segCtx.stroke();
          }

          // Hero spotlight aura glowing behind the front-focused app
          if (isLockedThis && depth > 0.35) {
            const pulse = 0.88 + 0.12 * Math.sin(elapsed * 3.2);
            const spotR = 64 * pulse;
            const spotGrad = frontCtx.createRadialGradient(
              pos.x,
              pos.y,
              4,
              pos.x,
              pos.y,
              spotR
            );
            if (isDark) {
              spotGrad.addColorStop(0, 'rgba(255, 224, 156, 0.44)');
              spotGrad.addColorStop(0.45, 'rgba(176, 126, 255, 0.24)');
              spotGrad.addColorStop(1, 'rgba(88, 184, 255, 0)');
            } else {
              spotGrad.addColorStop(0, 'rgba(238, 168, 76, 0.34)');
              spotGrad.addColorStop(0.48, 'rgba(142, 92, 232, 0.16)');
              spotGrad.addColorStop(1, 'rgba(42, 138, 228, 0)');
            }
            frontCtx.fillStyle = spotGrad;
            frontCtx.beginPath();
            frontCtx.arc(pos.x, pos.y, spotR, 0, Math.PI * 2);
            frontCtx.fill();
          }

          // Position the interactive 3D orbiting app DOM node directly in GPU transform space
          const el = orbitItemRefs.current[i];
          if (el) {
            const hasLockedOther = lockedSlotNow !== null && !isLockedThis;
            const baseScale = 0.72 + (depth + 1) * 0.21; // 0.72 back -> 0.93 sides -> 1.14 front
            const scale = isLockedThis
              ? baseScale + Math.max(0, depth) * 0.22 // Hero 1.36x spotlight pop at front!
              : hasLockedOther
                ? baseScale * 0.92
                : baseScale;
            const baseOpacity = 0.72 + (depth + 1) * 0.14;
            const opacity = isLockedThis
              ? 1
              : hasLockedOther
                ? baseOpacity * 0.78
                : baseOpacity;
            const zLayer = isLockedThis && depth >= 0 ? 26 : depth < 0 ? 5 : 24;

            el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`;
            el.style.opacity = opacity.toFixed(3);
            el.style.zIndex = String(zLayer);
          }
        }

        // Render prismatic cosmic shockwave + 28 micro-sparks on arrival at the front spotlight
        if (arrivalBurst) {
          const pFront = project(
            FRONT_ANGLE,
            orbitRNorm,
            0,
            cx,
            cy,
            radiusX,
            inclination,
            cosR,
            sinR
          );
          const progress = Math.min(1, arrivalBurst.age / arrivalBurst.duration);
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const fadeOut = Math.pow(1 - progress, 1.6);

          // Expanding outer prismatic ring
          const ringR1 = 22 + easeOut * 88;
          frontCtx.strokeStyle = isDark
            ? `rgba(255, 218, 146, ${fadeOut * 0.72})`
            : `rgba(232, 158, 68, ${fadeOut * 0.62})`;
          frontCtx.lineWidth = Math.max(0.8, 2.4 * (1 - progress));
          frontCtx.beginPath();
          frontCtx.arc(pFront.x, pFront.y, ringR1, 0, Math.PI * 2);
          frontCtx.stroke();

          // Secondary delayed violet-cyan echo ring
          if (progress > 0.08) {
            const p2 = Math.min(1, (progress - 0.08) / 0.92);
            const e2 = 1 - Math.pow(1 - p2, 3);
            const f2 = Math.pow(1 - p2, 1.7);
            const ringR2 = 16 + e2 * 64;
            frontCtx.strokeStyle = isDark
              ? `rgba(154, 124, 255, ${f2 * 0.62})`
              : `rgba(118, 72, 224, ${f2 * 0.5})`;
            frontCtx.lineWidth = Math.max(0.6, 1.7 * (1 - p2));
            frontCtx.beginPath();
            frontCtx.arc(pFront.x, pFront.y, ringR2, 0, Math.PI * 2);
            frontCtx.stroke();
          }

          // 28 starburst sparkle motes scattering outward
          for (let k = 0; k < arrivalBurst.sparks.length; k++) {
            const sp = arrivalBurst.sparks[k];
            const dist = easeOut * sp.speed;
            const sx = pFront.x + Math.cos(sp.angle) * dist;
            const sy = pFront.y + Math.sin(sp.angle) * dist * 0.72;
            const sCol = isDark ? sp.colorDark : sp.colorLight;
            if (k % 4 === 0) {
              drawStarFlare(
                frontCtx,
                sx,
                sy,
                sp.size * (1.8 - progress * 0.9),
                sCol,
                fadeOut * 0.95,
                isDark
              );
            } else {
              frontCtx.fillStyle = `rgba(${sCol.r}, ${sCol.g}, ${sCol.b}, ${fadeOut * 0.9})`;
              frontCtx.beginPath();
              frontCtx.arc(sx, sy, Math.max(0.6, sp.size * (1 - progress * 0.55)), 0, Math.PI * 2);
              frontCtx.fill();
            }
          }
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [prefersReduced, pointerRef, seedKey, prefersReduced ? theme : null]);

  // Ultra-smooth radial edge fade so the galaxy dissolves invisibly into deep space (zero box edge)
  const canvasMaskStyle = {
    WebkitMaskImage:
      'radial-gradient(ellipse 46% 44% at 50% 50%, black 44%, rgba(0,0,0,0.68) 66%, transparent 90%)',
    maskImage:
      'radial-gradient(ellipse 46% 44% at 50% 50%, black 44%, rgba(0,0,0,0.68) 66%, transparent 90%)',
  };

  return (
    <div className="relative isolate aspect-square w-full">
      {/* BACK GALAXY LAYER (Behind the Recessed App Icon — Far Side of Orbit) */}
      <div
        aria-hidden="true"
        style={canvasMaskStyle}
        className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[470%] w-[650%] -translate-x-1/2 -translate-y-1/2"
      >
        <canvas ref={backCanvasRef} className="h-full w-full" />
      </div>

      {/* CENTER APP ICON LAYER (Recessed Physically Deeper INSIDE the 3D Galactic Plane) */}
      <div className="relative z-[10] h-full w-full">{children}</div>

      {/* FRONT GALAXY LAYER (Sweeping Directly Across the Front of the Recessed Icon) */}
      <div
        aria-hidden="true"
        style={canvasMaskStyle}
        className="pointer-events-none absolute left-1/2 top-1/2 z-[20] h-[470%] w-[650%] -translate-x-1/2 -translate-y-1/2"
      >
        <canvas ref={frontCanvasRef} className="h-full w-full" />
      </div>

      {/* 5 ORBITING APPLICATION SATELLITES (True 3D Depth-Sorted Ring Around the Galaxy) */}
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
              setHoveredOrbitIdx(slotIdx);
              onHoverOrbitIndex?.(productIndex);
            }}
            onPointerLeave={() => {
              orbitPausedRef.current = false;
              setHoveredOrbitIdx(null);
              onHoverOrbitIndex?.(null);
            }}
            onFocus={() => {
              orbitPausedRef.current = true;
              setHoveredOrbitIdx(slotIdx);
              onHoverOrbitIndex?.(productIndex);
            }}
            onBlur={() => {
              orbitPausedRef.current = false;
              setHoveredOrbitIdx(null);
              onHoverOrbitIndex?.(null);
            }}
            style={{
              left: '50%',
              top: '50%',
              willChange: 'transform, opacity',
            }}
            className="group/orb absolute flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-[24%] focus:outline-none sm:h-[58px] sm:w-[58px]"
          >
            {/* Soft Color-Matched Orbital Planet Aura */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-3 rounded-full blur-md transition-opacity duration-300 ${
                isLockedFront ? 'opacity-100' : isHovered || isHighlighted ? 'opacity-90' : 'opacity-55'
              }`}
              style={{
                background: isLockedFront
                  ? `radial-gradient(circle, ${isUploaded ? 'rgba(255, 218, 146, 0.78)' : palette.glowColor} 0%, rgba(164, 114, 255, 0.36) 54%, transparent 78%)`
                  : `radial-gradient(circle, ${isUploaded ? 'rgba(164, 124, 255, 0.4)' : palette.glowColor} 0%, transparent 74%)`,
              }}
            />

            {/* Spinning Prismatic Cosmic Energy Ring when Whipped to Front Spotlight */}
            {isLockedFront && (
              <span
                aria-hidden="true"
                className="orbital-spin pointer-events-none absolute -inset-[5px] rounded-[28%] opacity-95"
                style={{
                  animationDuration: '3.6s',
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

            {/* Sculpted Satellite Squircle (Preserves uploaded artwork cleanly; jewel gradient for built-in icons) */}
            <span
              className="relative flex h-full w-full items-center justify-center rounded-[24%] p-[1.5px] transition-transform duration-200 group-hover/orb:scale-110 group-active/orb:scale-95"
              style={{
                background: isLockedFront
                  ? 'linear-gradient(148deg, #FFFDF8 0%, #FFD68A 38%, #A67EFF 72%, #76E4FF 100%)'
                  : 'linear-gradient(148deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.18) 52%, rgba(255, 255, 255, 0.42) 100%)',
                boxShadow: isLockedFront
                  ? `0 14px 32px -6px rgba(10, 8, 22, 0.7), 0 0 24px -2px ${isUploaded ? 'rgba(255, 214, 138, 0.5)' : palette.glowColor}`
                  : `0 10px 22px -6px rgba(10, 8, 22, 0.52), 0 0 16px -4px ${isUploaded ? 'rgba(142, 102, 255, 0.32)' : palette.glowColor}`,
              }}
            >
              <span
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[22%] border border-white/20"
                style={
                  isUploaded
                    ? undefined
                    : {
                        background: getGradient(item.colors),
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.48), inset 0 -2px 5px rgba(0, 0, 0, 0.25)',
                      }
                }
              >
                {!isUploaded && (
                  <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(140deg,rgba(255,255,255,0.28)_0%,transparent_54%)]" />
                )}
                <ProductAppGlyph
                  iconId={item.icon}
                  className="relative h-[58%] w-[58%]"
                />
              </span>
            </span>

            {/* Floating Holographic Spotlight Pill on Selection / Hover */}
            <span
              className={`pointer-events-none absolute left-1/2 top-[calc(100%+9px)] inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow-md backdrop-blur-md transition-all duration-200 ${
                isLockedFront
                  ? 'translate-y-0 border-[#E8C996]/60 bg-white/95 text-[#1A1815] opacity-100 shadow-[0_6px_18px_-4px_rgba(232,186,126,0.45)] dark:bg-[#14172C]/95 dark:text-[#FFFDF8]'
                  : isHovered || isHighlighted
                    ? 'translate-y-0 border-[color:var(--line)] bg-white/88 text-[color:var(--tx)] opacity-100 dark:bg-[#111426]/90'
                    : 'translate-y-1 border-[color:var(--line)] bg-white/88 text-[color:var(--tx)] opacity-0 dark:bg-[#111426]/90'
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
