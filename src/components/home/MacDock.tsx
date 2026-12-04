import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Product } from '../../types/product';
import { getGradient } from '../../data/products';
import { ProductAppGlyph } from '../products/ProductAppIcon';

interface MacDockProps {
  products: Product[];
  activeIndex: number | null;
  onHoverIndex: (index: number | null) => void;
  onPickIndex: (index: number) => void;
}

/**
 * Softly v3 Physics-Driven Liquid Glass Dock:
 * - Continuous 60fps `requestAnimationFrame` spring magnification & lateral displacement.
 * - Cursor-tracking crystal glass reflection band gliding across the dock bar.
 * - Tactile macOS spring click bounce on selection.
 */
export function MacDock({
  products,
  activeIndex,
  onHoverIndex,
  onPickIndex,
}: MacDockProps) {
  const dockRef = useRef<HTMLElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mouseXRef = useRef<number | null>(null);
  const scalesRef = useRef<number[]>(products.map(() => 1));
  const rafRef = useRef<number>(0);
  const [bouncedIndex, setBouncedIndex] = useState<number | null>(null);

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
      const dock = dockRef.current;
      const items = itemRefs.current;
      if (!dock || !items[0] || !items[1]) {
        rafRef.current = 0;
        return;
      }

      const w0 = items[0].offsetWidth;
      const gap = items[1].offsetLeft - items[0].offsetLeft - w0;
      const dockLeft = dock.getBoundingClientRect().left + dock.clientLeft;
      const count = products.length;
      let busy = false;

      products.forEach((_, i) => {
        const el = items[i];
        if (!el) return;
        const target =
          mouseXRef.current == null
            ? 1
            : 1 +
              0.8 *
                Math.pow(
                  Math.max(
                    0,
                    1 -
                      Math.abs(
                        mouseXRef.current -
                          (dockLeft + el.offsetLeft + w0 / 2)
                      ) /
                        (w0 * 2.3)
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

      const totalWidth =
        scalesRef.current.reduce((acc, s) => acc + w0 * s, 0) +
        gap * (count - 1);
      const baseWidth = count * w0 + gap * (count - 1);
      let cursorX = items[0].offsetLeft - (totalWidth - baseWidth) / 2;

      products.forEach((_, i) => {
        const el = items[i];
        if (!el) return;
        const scaledW = w0 * (scalesRef.current[i] ?? 1);
        const offsetX = cursorX + scaledW / 2 - (el.offsetLeft + w0 / 2);
        el.style.setProperty('--s', (scalesRef.current[i] ?? 1).toFixed(3));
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
        sheenRef.current.style.transform = `translate3d(${relX - 90}px, 0, 0)`;
      }
    }
  };

  const handlePointerLeave = () => {
    mouseXRef.current = null;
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

  return (
    <nav
      ref={dockRef}
      aria-label="Applications dock"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="glass fixed bottom-[calc(14px+env(safe-area-inset-bottom,0px))] left-1/2 z-20 flex max-w-[calc(100vw-12px)] -translate-x-1/2 items-end gap-1.5 rounded-[26px] px-2.5 py-2 sm:gap-2.5 sm:px-3.5 sm:py-2.5"
    >
      {/* Clipped Cursor-Following Liquid Specular Sheen inside Dock Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        <div
          ref={sheenRef}
          className="absolute inset-y-0 left-0 w-[180px] opacity-0 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.22) 45%, transparent 72%)',
          }}
        />
      </div>

      {products.map((app, i) => (
        <div
          key={app.id}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          className={`di ${bouncedIndex === i ? 'bump' : ''}`}
          style={{ animationDelay: `${0.15 + i * 0.06}s` }}
        >
          <span className="tip">{app.name}</span>
          <button
            type="button"
            aria-label={app.name}
            aria-pressed={activeIndex === i}
            style={{ background: getGradient(app.colors) }}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') onHoverIndex(i);
            }}
            onClick={() => handleIconClick(i)}
            className="ico relative overflow-hidden"
          >
            <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/24 via-transparent to-black/15" />
            <ProductAppGlyph
              iconId={app.icon}
              className="relative h-[58%] w-[58%]"
            />
          </button>
          <i className={`dot ${activeIndex === i ? 'on' : ''}`} />
        </div>
      ))}
    </nav>
  );
}
