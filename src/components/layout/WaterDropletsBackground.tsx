import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface DropletSpec {
  id: number;
  x: string;
  y: string;
  w: number;
  h: number;
  radius: string;
  rotate: number;
  opacity: number;
  duration: number;
  delay: number;
  highlightSize: number;
  depth: 1 | 2 | 3; // 1 = far micro-mist, 2 = mid glass, 3 = near foreground droplet
  hasSecondaryGlint?: boolean;
}

interface RippleWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * Curated organic scatter of crystal-clear water droplets across 3 optical depth planes.
 * Weighted around perimeter & open breathing spaces so central focus stays razor sharp.
 */
const DROPLETS: DropletSpec[] = [
  // Top-left cluster
  { id: 1, x: '6%', y: '13%', w: 19, h: 17, radius: '54% 46% 52% 48% / 48% 55% 45% 52%', rotate: -14, opacity: 0.94, duration: 15, delay: 0, highlightSize: 4.8, depth: 3, hasSecondaryGlint: true },
  { id: 2, x: '11.5%', y: '18.5%', w: 9, h: 8.5, radius: '48% 52% 46% 54% / 53% 47% 53% 47%', rotate: 12, opacity: 0.84, duration: 18, delay: -3, highlightSize: 2.5, depth: 2 },
  { id: 3, x: '4%', y: '25.5%', w: 13, h: 14, radius: '52% 48% 55% 45% / 46% 52% 48% 54%', rotate: 22, opacity: 0.9, duration: 16, delay: -6, highlightSize: 3.3, depth: 2 },
  { id: 4, x: '17%', y: '10.5%', w: 7, h: 7, radius: '50% 50% 48% 52% / 52% 48% 50% 50%', rotate: 0, opacity: 0.78, duration: 20, delay: -2, highlightSize: 2, depth: 1 },
  { id: 5, x: '22%', y: '22%', w: 15, h: 13.5, radius: '56% 44% 50% 50% / 49% 53% 47% 51%', rotate: -26, opacity: 0.88, duration: 19, delay: -8, highlightSize: 3.8, depth: 3, hasSecondaryGlint: true },

  // Top-right cluster
  { id: 6, x: '84%', y: '12%', w: 23, h: 20, radius: '51% 49% 54% 46% / 47% 54% 46% 53%', rotate: 16, opacity: 0.96, duration: 17, delay: -4, highlightSize: 5.8, depth: 3, hasSecondaryGlint: true },
  { id: 7, x: '91%', y: '19%', w: 11.5, h: 12, radius: '47% 53% 51% 49% / 54% 46% 52% 48%', rotate: -10, opacity: 0.86, duration: 14, delay: -1, highlightSize: 3, depth: 2 },
  { id: 8, x: '77%', y: '17%', w: 8, h: 7.5, radius: '53% 47% 49% 51% / 50% 50% 52% 48%', rotate: 30, opacity: 0.8, duration: 21, delay: -9, highlightSize: 2, depth: 1 },
  { id: 9, x: '94%', y: '31%', w: 16, h: 14.5, radius: '55% 45% 48% 52% / 46% 54% 49% 51%', rotate: -18, opacity: 0.92, duration: 16, delay: -5, highlightSize: 4.2, depth: 3, hasSecondaryGlint: true },
  { id: 10, x: '72%', y: '9.5%', w: 6.5, h: 6.5, radius: '50%', rotate: 0, opacity: 0.76, duration: 19, delay: -7, highlightSize: 1.8, depth: 1 },

  // Mid-left & mid-right scatter
  { id: 11, x: '8.5%', y: '44%', w: 22, h: 19.5, radius: '49% 51% 55% 45% / 52% 48% 51% 49%', rotate: -8, opacity: 0.95, duration: 18, delay: -2, highlightSize: 5.2, depth: 3, hasSecondaryGlint: true },
  { id: 12, x: '15%', y: '51%', w: 8.5, h: 9, radius: '52% 48% 47% 53% / 48% 52% 54% 46%', rotate: 25, opacity: 0.82, duration: 15, delay: -10, highlightSize: 2.3, depth: 2 },
  { id: 13, x: '3.5%', y: '58%', w: 11.5, h: 10.5, radius: '54% 46% 50% 50% / 51% 49% 47% 53%', rotate: -20, opacity: 0.86, duration: 22, delay: -4, highlightSize: 3, depth: 2 },
  { id: 14, x: '26%', y: '37%', w: 7, h: 6.5, radius: '50% 50% 53% 47% / 48% 52% 50% 50%', rotate: 14, opacity: 0.74, duration: 20, delay: -11, highlightSize: 2, depth: 1 },
  { id: 15, x: '88%', y: '48%', w: 20, h: 18, radius: '53% 47% 46% 54% / 51% 49% 55% 45%', rotate: 19, opacity: 0.94, duration: 16, delay: -6, highlightSize: 4.8, depth: 3, hasSecondaryGlint: true },
  { id: 16, x: '81%', y: '56%', w: 9.5, h: 9, radius: '48% 52% 53% 47% / 49% 51% 48% 52%', rotate: -15, opacity: 0.82, duration: 19, delay: -1, highlightSize: 2.5, depth: 2 },
  { id: 17, x: '95%', y: '62%', w: 7.5, h: 8, radius: '51% 49% 48% 52% / 53% 47% 50% 50%', rotate: 8, opacity: 0.78, duration: 17, delay: -8, highlightSize: 2, depth: 1 },
  { id: 18, x: '74%', y: '38%', w: 6.5, h: 6.5, radius: '50%', rotate: 0, opacity: 0.72, duration: 21, delay: -5, highlightSize: 1.8, depth: 1 },

  // Lower-left & lower-right droplets
  { id: 19, x: '12%', y: '74%', w: 17, h: 15.5, radius: '52% 48% 54% 46% / 47% 53% 50% 50%', rotate: 11, opacity: 0.92, duration: 16, delay: -3, highlightSize: 4.2, depth: 3, hasSecondaryGlint: true },
  { id: 20, x: '6%', y: '82%', w: 9, h: 8.5, radius: '46% 54% 50% 50% / 52% 48% 53% 47%', rotate: -22, opacity: 0.82, duration: 19, delay: -7, highlightSize: 2.4, depth: 2 },
  { id: 21, x: '21%', y: '84%', w: 13.5, h: 12.5, radius: '55% 45% 49% 51% / 50% 50% 46% 54%', rotate: 18, opacity: 0.88, duration: 17, delay: -12, highlightSize: 3.4, depth: 2 },
  { id: 22, x: '86%', y: '75%', w: 18, h: 16.5, radius: '48% 52% 54% 46% / 53% 47% 49% 51%', rotate: -12, opacity: 0.93, duration: 15, delay: -9, highlightSize: 4.4, depth: 3, hasSecondaryGlint: true },
  { id: 23, x: '92%', y: '83%', w: 10, h: 9.5, radius: '53% 47% 48% 52% / 47% 53% 52% 48%', rotate: 24, opacity: 0.84, duration: 20, delay: -2, highlightSize: 2.6, depth: 2 },
  { id: 24, x: '77%', y: '86%', w: 7.5, h: 7, radius: '50% 50% 52% 48% / 49% 51% 50% 50%', rotate: -6, opacity: 0.76, duration: 18, delay: -6, highlightSize: 2, depth: 1 },

  // Ultra-tiny delicate mist micro-beads
  { id: 25, x: '36%', y: '14%', w: 6, h: 6, radius: '50%', rotate: 0, opacity: 0.72, duration: 22, delay: -4, highlightSize: 1.7, depth: 1 },
  { id: 26, x: '62%', y: '13%', w: 8, h: 7.5, radius: '52% 48% 49% 51% / 48% 52% 51% 49%', rotate: 15, opacity: 0.76, duration: 19, delay: -10, highlightSize: 2.1, depth: 2 },
  { id: 27, x: '32%', y: '78%', w: 7, h: 7, radius: '49% 51% 50% 50% / 51% 49% 50% 50%', rotate: -9, opacity: 0.72, duration: 21, delay: -3, highlightSize: 1.9, depth: 1 },
  { id: 28, x: '66%', y: '76%', w: 6.5, h: 6, radius: '50%', rotate: 0, opacity: 0.7, duration: 23, delay: -11, highlightSize: 1.8, depth: 1 },
];

const LAYER_1 = DROPLETS.filter((d) => d.depth === 1);
const LAYER_2 = DROPLETS.filter((d) => d.depth === 2);
const LAYER_3 = DROPLETS.filter((d) => d.depth === 3);

function DropletPlane({ items }: { items: DropletSpec[] }) {
  return (
    <>
      {items.map((d) => {
        const style: CSSProperties = {
          left: d.x,
          top: d.y,
          width: `${d.w}px`,
          height: `${d.h}px`,
          borderRadius: d.radius,
          opacity: d.opacity,
          animationDuration: `${d.duration}s`,
          animationDelay: `${d.delay}s`,
          '--drop-rot': `${d.rotate}deg`,
        } as CSSProperties;

        return (
          <span key={d.id} className="water-droplet" style={style}>
            <span
              className="water-droplet-glint"
              style={{
                width: `${d.highlightSize}px`,
                height: `${Math.max(1.5, d.highlightSize * 0.72)}px`,
              }}
            />
            {d.hasSecondaryGlint && (
              <span
                className="water-droplet-glint-sub"
                style={{
                  width: `${Math.max(1.6, d.highlightSize * 0.42)}px`,
                  height: `${Math.max(1.6, d.highlightSize * 0.42)}px`,
                }}
              />
            )}
          </span>
        );
      })}
    </>
  );
}

/**
 * Interactive 3-plane parallax transparent water droplets + live crystal water ripples
 * on pointer click/tap. Pure GPU transforms (`translate3d` & `scale`), zero layout cost.
 */
export function WaterDropletsBackground() {
  const prefersReduced = useReducedMotion();
  const farRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const cursorSheenRef = useRef<HTMLDivElement>(null);
  const [ripples, setRipples] = useState<RippleWave[]>([]);
  const nextIdRef = useRef(1);

  // Smooth spring-interpolated 3-depth parallax driven by pointer movement
  useEffect(() => {
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const animate = () => {
      curX += (targetX - curX) * 0.065;
      curY += (targetY - curY) * 0.065;

      if (farRef.current) {
        farRef.current.style.transform = `translate3d(${curX * 8}px, ${curY * 8}px, 0)`;
      }
      if (midRef.current) {
        midRef.current.style.transform = `translate3d(${curX * 16}px, ${curY * 16}px, 0)`;
      }
      if (nearRef.current) {
        nearRef.current.style.transform = `translate3d(${curX * 28}px, ${curY * 28}px, 0)`;
      }

      if (Math.abs(targetX - curX) > 0.0005 || Math.abs(targetY - curY) > 0.0005) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = -nx;
      targetY = -ny;

      if (cursorSheenRef.current) {
        cursorSheenRef.current.style.opacity = '1';
        cursorSheenRef.current.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
      }

      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (cursorSheenRef.current) {
        cursorSheenRef.current.style.opacity = '0';
      }
      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const handlePointerDown = (e: globalThis.PointerEvent) => {
      const id = nextIdRef.current++;
      const size = 240 + Math.round((id % 3) * 40);
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 1350);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
    >
      {/* Subtle monochrome sunlit sheen that follows pointer like light on clear glass */}
      {!prefersReduced && (
        <div
          ref={cursorSheenRef}
          className="absolute left-0 top-0 h-[480px] w-[480px] rounded-full opacity-0 transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.48) 0%, rgba(255,253,247,0.16) 34%, transparent 68%)',
          }}
        />
      )}

      {/* Depth Plane 1: Distant micro-mist droplets */}
      <div ref={farRef} className="absolute -inset-6 will-change-transform">
        <DropletPlane items={LAYER_1} />
      </div>

      {/* Depth Plane 2: Mid-glass droplets */}
      <div ref={midRef} className="absolute -inset-8 will-change-transform">
        <DropletPlane items={LAYER_2} />
      </div>

      {/* Depth Plane 3: Foreground clear optical droplets */}
      <div ref={nearRef} className="absolute -inset-10 will-change-transform">
        <DropletPlane items={LAYER_3} />
      </div>

      {/* Interactive Concentric Water Ripples on Click / Tap */}
      {ripples.map((r) => (
        <div key={r.id}>
          <span
            className="water-ripple-ring"
            style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
          />
          <span
            className="water-ripple-ring water-ripple-ring-inner"
            style={{
              left: r.x,
              top: r.y,
              width: r.size * 0.68,
              height: r.size * 0.68,
            }}
          />
        </div>
      ))}
    </div>
  );
}
