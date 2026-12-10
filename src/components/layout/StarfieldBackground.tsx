import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useThemeStore } from '../../store/themeStore';

interface DriftingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSize: number;
  depth: number; // 0.35 to 1.0
  rotation: number;
  rotationSpeed: number;
  twinklePhase: number;
  twinkleSpeed: number;
  isBronze: boolean;
  isCrossStar: boolean;
  baseAlpha: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  size: number;
  life: number;
  maxLife: number;
  isBronze: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
  isBronze: boolean;
  isCross: boolean;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  delay: number;
}

interface StarfieldBackgroundProps {
  /** Pause the rAF animation loop when obscured (e.g. expanded fullscreen panel) */
  paused?: boolean;
}

type HaloSurface = OffscreenCanvas | HTMLCanvasElement;

function createHaloSprite(colorStops: [string, string]): HaloSurface {
  const size = 48;
  const half = size * 0.5;
  const canvas: HaloSurface =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(size, size)
      : Object.assign(document.createElement('canvas'), { width: size, height: size });
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, colorStops[0]);
    grad.addColorStop(1, colorStops[1]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(half, half, half, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

let cachedHalos: {
  darkBronze: HaloSurface;
  darkSilver: HaloSurface;
  lightBronze: HaloSurface;
  lightSilver: HaloSurface;
} | null = null;

function getHaloSprites() {
  if (!cachedHalos) {
    cachedHalos = {
      darkBronze: createHaloSprite(['rgba(255, 218, 152, 0.42)', 'rgba(255, 218, 152, 0)']),
      darkSilver: createHaloSprite(['rgba(164, 188, 255, 0.36)', 'rgba(164, 188, 255, 0)']),
      lightBronze: createHaloSprite(['rgba(148, 163, 184, 0.28)', 'rgba(148, 163, 184, 0)']),
      lightSilver: createHaloSprite(['rgba(100, 116, 139, 0.22)', 'rgba(100, 116, 139, 0)']),
    };
  }
  return cachedHalos;
}

/**
 * Draw a whisper-soft, delicate 4-point star (✦) with a pre-rendered OffscreenCanvas halo.
 */
function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  rotation: number,
  fillStyle: string,
  haloSprite?: HaloSurface,
  haloAlpha = 0
) {
  if (haloSprite && haloAlpha > 0.01 && outerRadius >= 2.2) {
    const r = outerRadius * 2.1;
    ctx.save();
    ctx.globalAlpha = Math.min(1, haloAlpha);
    ctx.drawImage(haloSprite, x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }

  const inner = outerRadius * 0.22;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -outerRadius);
  ctx.quadraticCurveTo(inner * 0.4, -inner * 0.4, outerRadius, 0);
  ctx.quadraticCurveTo(inner * 0.4, inner * 0.4, 0, outerRadius);
  ctx.quadraticCurveTo(-inner * 0.4, inner * 0.4, -outerRadius, 0);
  ctx.quadraticCurveTo(-inner * 0.4, -inner * 0.4, 0, -outerRadius);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
}

/**
 * High-FPS Ethereal Monochrome Starfield:
 * - Whisper-soft, low-contrast drifting & crisscrossing celestial stardust so the center stage stays dominant
 * - Pauses rAF completely when document.hidden or paused (e.g. expanded fullscreen panel)
 * - Uses pre-rendered OffscreenCanvas halo sprites to avoid per-star radial gradient allocations
 */
export function StarfieldBackground({ paused = false }: StarfieldBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const theme = useThemeStore((state) => state.theme);
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const pausedRef = useRef(paused);
  const loopSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    loopSyncRef.current?.();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let maxDpr = 2;
    let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const starCount = Math.min(74, Math.max(40, Math.round((width * height) / 21500)));
    const stars: DriftingStar[] = [];

    const createStar = (): DriftingStar => {
      const depth = 0.3 + Math.random() * 0.7;
      const angleChoices = [
        -0.32 + Math.random() * 0.64,
        Math.PI - 0.32 + Math.random() * 0.64,
        0.5 + Math.random() * 0.52,
        Math.PI - 0.5 - Math.random() * 0.52,
        -0.5 - Math.random() * 0.52,
      ];
      const angle = angleChoices[Math.floor(Math.random() * angleChoices.length)];
      const speed = (0.18 + Math.random() * 0.38) * depth;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        baseSize: (1.8 + Math.random() * 3.8) * (0.65 + depth * 0.48),
        depth,
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.011,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.018 + Math.random() * 0.028,
        isBronze: Math.random() < 0.62,
        isCrossStar: Math.random() < 0.72,
        // Kept intentionally whisper-soft so stars shimmer delicately rather than looking stark
        baseAlpha: 0.075 + depth * 0.145,
      };
    };

    for (let i = 0; i < starCount; i++) {
      stars.push(createStar());
    }

    const shootingStars: ShootingStar[] = [];
    const burstParticles: BurstParticle[] = [];
    const shockRings: ShockRing[] = [];

    const spawnShootingStar = (fast = false) => {
      const goRight = Math.random() > 0.45;
      const startX = goRight
        ? -40 + Math.random() * width * 0.6
        : width + 40 - Math.random() * width * 0.6;
      const startY = Math.random() * height * 0.68;
      const angle = goRight
        ? 0.22 + Math.random() * 0.36
        : Math.PI - (0.22 + Math.random() * 0.36);
      const speed = fast ? 10.5 + Math.random() * 4.5 : 6.4 + Math.random() * 4.2;

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: fast ? 115 + Math.random() * 75 : 75 + Math.random() * 70,
        size: fast ? 3.2 + Math.random() * 1.6 : 2.6 + Math.random() * 1.5,
        life: 0,
        maxLife: fast ? 40 + Math.random() * 20 : 54 + Math.random() * 32,
        isBronze: Math.random() < 0.65,
      });
    };

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      lastTrailTime: 0,
    };

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      const prevX = pointer.active ? pointer.x : e.clientX;
      const prevY = pointer.active ? pointer.y : e.clientY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      if (prefersReduced) return;

      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      const speed = Math.hypot(dx, dy);
      const now = performance.now();

      if (speed > 4 && now - pointer.lastTrailTime > 38) {
        pointer.lastTrailTime = now;
        const count = speed > 24 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const spreadAngle = Math.random() * Math.PI * 2;
          const drift = 0.22 + Math.random() * 0.62;
          burstParticles.push({
            x: e.clientX + (Math.random() - 0.5) * 12,
            y: e.clientY + (Math.random() - 0.5) * 12,
            vx: -dx * 0.036 + Math.cos(spreadAngle) * drift,
            vy: -dy * 0.036 + Math.sin(spreadAngle) * drift,
            size: 1.9 + Math.random() * 2.5,
            rotation: Math.random() * Math.PI,
            rotationSpeed: (Math.random() - 0.5) * 0.08,
            life: 0,
            maxLife: 28 + Math.random() * 18,
            isBronze: Math.random() < 0.68,
            isCross: Math.random() < 0.72,
          });
        }
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: globalThis.PointerEvent) => {
      if (prefersReduced) return;

      const cx = e.clientX;
      const cy = e.clientY;

      shockRings.push(
        {
          x: cx,
          y: cy,
          radius: 5,
          maxRadius: 155,
          life: 0,
          maxLife: 44,
          delay: 0,
        },
        {
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: 100,
          life: 0,
          maxLife: 36,
          delay: 6,
        }
      );

      const burstCount = 15;
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.3;
        const speed = 1.7 + Math.random() * 4.0;
        burstParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.4 + Math.random() * 3.4,
          rotation: Math.random() * Math.PI,
          rotationSpeed: (Math.random() - 0.5) * 0.13,
          life: 0,
          maxLife: 40 + Math.random() * 22,
          isBronze: i % 2 === 0,
          isCross: i % 3 !== 0,
        });
      }

      for (const s of stars) {
        const dx = s.x - cx;
        const dy = s.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 240) {
          const impulse = (1 - dist / 240) * 1.55;
          s.vx += (dx / dist) * impulse;
          s.vy += (dy / dist) * impulse;
        }
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    if (prefersReduced) {
      const dark = isDarkRef.current;
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        const a = dark ? s.baseAlpha * 1.65 : s.baseAlpha;
        const color = dark
          ? s.isBronze
            ? `rgba(244, 214, 162, ${a})`
            : `rgba(214, 224, 255, ${a * 0.92})`
          : s.isBronze
            ? `rgba(148, 163, 184, ${a})`
            : `rgba(100, 116, 139, ${a * 0.85})`;
        if (s.isCrossStar) {
          drawFourPointStar(ctx, s.x, s.y, s.baseSize, s.rotation, color);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.baseSize * 0.34, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerleave', handlePointerLeave);
        window.removeEventListener('pointerdown', handlePointerDown);
      };
    }

    const halos = getHaloSprites();
    let rafId = 0;
    let isLoopRunning = false;
    let inView = true;
    let frame = 0;
    let nextMeteorFrame = 55;

    // Silent one-way FPS governor: 2s average frame-time window; < 45fps twice consecutively -> cap DPR <= 1.25 & trim ~35% stars
    let governorDegraded = false;
    let lowFpsStreak = 0;
    let fpsSampleTime = 0;
    let fpsSampleFrames = 0;
    let lastSampleNow = performance.now();

    spawnShootingStar(false);

    const tick = (now: number) => {
      if (document.hidden || pausedRef.current || !inView) {
        rafId = 0;
        isLoopRunning = false;
        return;
      }

      if (!governorDegraded) {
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

      frame++;
      const dark = isDarkRef.current;
      ctx.clearRect(0, 0, width, height);

      if (frame >= nextMeteorFrame) {
        spawnShootingStar(Math.random() < 0.42);
        nextMeteorFrame = frame + 85 + Math.floor(Math.random() * 115);
      }

      if (pointer.active) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          175
        );
        if (dark) {
          halo.addColorStop(0, 'rgba(156, 132, 255, 0.095)');
          halo.addColorStop(0.55, 'rgba(112, 168, 255, 0.03)');
          halo.addColorStop(1, 'rgba(112, 168, 255, 0)');
        } else {
          halo.addColorStop(0, 'rgba(148, 163, 184, 0.055)');
          halo.addColorStop(0.55, 'rgba(148, 163, 184, 0.018)');
          halo.addColorStop(1, 'rgba(148, 163, 184, 0)');
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 175, 0, Math.PI * 2);
        ctx.fill();
      }

      const hoverRadius = 180;
      const nearbyHovered: { star: DriftingStar; proximity: number }[] = [];

      // 1. Update & render whisper-soft crisscrossing stars + subtle hover constellation
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        const currentSpeed = Math.hypot(s.vx, s.vy);
        const maxCruise = 0.62 * s.depth;
        if (currentSpeed > maxCruise) {
          s.vx *= 0.964;
          s.vy *= 0.964;
        }

        let drawScale = 1;
        let alphaBoost = 0;

        if (pointer.active) {
          const dx = pointer.x - s.x;
          const dy = pointer.y - s.y;
          const dist = Math.hypot(dx, dy);

          if (dist < hoverRadius && dist > 1) {
            const proximity = 1 - dist / hoverRadius;
            const nx = dx / dist;
            const ny = dy / dist;
            s.x += (nx * 0.38 - ny * 0.52) * proximity * s.depth;
            s.y += (ny * 0.38 + nx * 0.52) * proximity * s.depth;
            s.rotation += 0.042 * proximity;
            drawScale = 1 + proximity * 0.45;
            alphaBoost = proximity * (dark ? 0.28 : 0.16);
            nearbyHovered.push({ star: s, proximity });

            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = dark
              ? `rgba(188, 198, 255, ${(proximity * 0.17).toFixed(3)})`
              : `rgba(148, 163, 184, ${(proximity * 0.12).toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        s.x += s.vx;
        s.y += s.vy;
        s.rotation += s.rotationSpeed;
        s.twinklePhase += s.twinkleSpeed;

        const pad = 26;
        if (s.x < -pad) s.x = width + pad;
        if (s.x > width + pad) s.x = -pad;
        if (s.y < -pad) s.y = height + pad;
        if (s.y > height + pad) s.y = -pad;

        const twinkle = 0.55 + 0.45 * Math.sin(s.twinklePhase);
        const alpha = dark
          ? Math.min(0.56, s.baseAlpha * 1.75 * twinkle + alphaBoost)
          : Math.min(0.36, s.baseAlpha * twinkle + alphaBoost);
        const radius = s.baseSize * drawScale * (0.88 + 0.14 * twinkle);

        const fillColor = dark
          ? s.isBronze
            ? `rgba(245, 214, 162, ${alpha.toFixed(3)})`
            : `rgba(218, 228, 255, ${(alpha * 0.92).toFixed(3)})`
          : s.isBronze
            ? `rgba(148, 163, 184, ${alpha.toFixed(3)})`
            : `rgba(100, 116, 139, ${(alpha * 0.85).toFixed(3)})`;

        const haloSprite = dark
          ? s.isBronze
            ? halos.darkBronze
            : halos.darkSilver
          : s.isBronze
            ? halos.lightBronze
            : halos.lightSilver;

        if (s.isCrossStar) {
          drawFourPointStar(ctx, s.x, s.y, radius, s.rotation, fillColor, haloSprite, alpha);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, Math.max(0.9, radius * 0.32), 0, Math.PI * 2);
          ctx.fillStyle = fillColor;
          ctx.fill();
        }
      }

      // Fleeting delicate constellation links within hover aura
      if (nearbyHovered.length > 1) {
        for (let i = 0; i < nearbyHovered.length; i++) {
          for (let j = i + 1; j < nearbyHovered.length; j++) {
            const a = nearbyHovered[i];
            const b = nearbyHovered[j];
            const dist = Math.hypot(a.star.x - b.star.x, a.star.y - b.star.y);
            if (dist < 120) {
              const linkAlpha =
                (1 - dist / 120) * Math.min(a.proximity, b.proximity) * (dark ? 0.2 : 0.12);
              ctx.beginPath();
              ctx.moveTo(a.star.x, a.star.y);
              ctx.lineTo(b.star.x, b.star.y);
              ctx.strokeStyle = dark
                ? `rgba(178, 192, 255, ${linkAlpha.toFixed(3)})`
                : `rgba(148, 163, 184, ${linkAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.55;
              ctx.stroke();
            }
          }
        }
      }

      // 2. Update & render airy silk shooting comets
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life++;

        const progress = m.life / m.maxLife;
        const fade =
          progress < 0.16
            ? progress / 0.16
            : Math.max(0, 1 - (progress - 0.16) / 0.84);

        const speed = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speed) * m.length * (0.48 + fade * 0.52);
        const tailY = m.y - (m.vy / speed) * m.length * (0.48 + fade * 0.52);

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        if (dark) {
          if (m.isBronze) {
            grad.addColorStop(0, `rgba(255, 224, 168, ${(0.64 * fade).toFixed(3)})`);
            grad.addColorStop(0.4, `rgba(218, 166, 255, ${(0.24 * fade).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(164, 128, 255, 0)');
          } else {
            grad.addColorStop(0, `rgba(210, 232, 255, ${(0.58 * fade).toFixed(3)})`);
            grad.addColorStop(0.4, `rgba(128, 184, 255, ${(0.22 * fade).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(104, 148, 255, 0)');
          }
        } else if (m.isBronze) {
          grad.addColorStop(0, `rgba(148, 163, 184, ${(0.38 * fade).toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(148, 163, 184, ${(0.14 * fade).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
        } else {
          grad.addColorStop(0, `rgba(100, 116, 139, ${(0.32 * fade).toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(100, 116, 139, ${(0.11 * fade).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(100, 116, 139, 0)');
        }

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = dark ? 1.35 : 1.15;
        ctx.lineCap = 'round';
        ctx.stroke();

        const headColor = dark
          ? m.isBronze
            ? `rgba(255, 234, 188, ${(0.76 * fade).toFixed(3)})`
            : `rgba(226, 240, 255, ${(0.72 * fade).toFixed(3)})`
          : m.isBronze
            ? `rgba(148, 163, 184, ${(0.44 * fade).toFixed(3)})`
            : `rgba(100, 116, 139, ${(0.4 * fade).toFixed(3)})`;
        const headHaloSprite = dark ? halos.darkSilver : halos.lightBronze;

        drawFourPointStar(
          ctx,
          m.x,
          m.y,
          m.size * (0.78 + 0.32 * fade),
          m.life * 0.08,
          headColor,
          headHaloSprite,
          fade * (dark ? 0.85 : 0.65)
        );

        if (
          m.life >= m.maxLife ||
          m.x < -180 ||
          m.x > width + 180 ||
          m.y < -180 ||
          m.y > height + 180
        ) {
          shootingStars.splice(i, 1);
        }
      }

      // 3. Update & render delicate click / hover burst star particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.935;
        p.vy *= 0.935;
        p.rotation += p.rotationSpeed;
        p.life++;

        const t = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - t * t) * (dark ? 0.68 : 0.42);
        const curSize = p.size * (1 - t * 0.42);

        const color = dark
          ? p.isBronze
            ? `rgba(255, 222, 158, ${alpha.toFixed(3)})`
            : `rgba(198, 214, 255, ${(alpha * 0.95).toFixed(3)})`
          : p.isBronze
            ? `rgba(148, 163, 184, ${alpha.toFixed(3)})`
            : `rgba(100, 116, 139, ${(alpha * 0.88).toFixed(3)})`;

        const burstHaloSprite = dark ? halos.darkSilver : halos.lightBronze;

        if (p.isCross) {
          drawFourPointStar(
            ctx,
            p.x,
            p.y,
            curSize,
            p.rotation,
            color,
            burstHaloSprite,
            alpha
          );
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.75, curSize * 0.32), 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }

        if (p.life >= p.maxLife) {
          burstParticles.splice(i, 1);
        }
      }

      // 4. Update & render soft click shockwave rings
      for (let i = shockRings.length - 1; i >= 0; i--) {
        const r = shockRings[i];
        if (r.delay > 0) {
          r.delay--;
          continue;
        }
        r.life++;
        const t = r.life / r.maxLife;
        const eased = 1 - Math.pow(1 - t, 3);
        r.radius = 5 + (r.maxRadius - 5) * eased;
        const alpha = (1 - t) * (dark ? 0.24 : 0.14);

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = dark
          ? `rgba(186, 176, 255, ${alpha.toFixed(3)})`
          : `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.95;
        ctx.stroke();

        if (r.life >= r.maxLife) {
          shockRings.splice(i, 1);
        }
      }

      if (!document.hidden && !pausedRef.current && inView) {
        rafId = requestAnimationFrame(tick);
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
      if (isLoopRunning || document.hidden || pausedRef.current || !inView) return;
      isLoopRunning = true;
      lastSampleNow = performance.now();
      fpsSampleTime = 0;
      fpsSampleFrames = 0;
      rafId = requestAnimationFrame(tick);
    };

    const syncLoopState = () => {
      if (document.hidden || pausedRef.current || !inView) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          inView = entry.isIntersecting;
          syncLoopState();
        },
        { threshold: 0 }
      );
      io.observe(canvas);
    }

    loopSyncRef.current = syncLoopState;
    document.addEventListener('visibilitychange', syncLoopState);
    syncLoopState();

    return () => {
      loopSyncRef.current = null;
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', syncLoopState);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [prefersReduced, prefersReduced ? theme : null]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] select-none"
    />
  );
}
