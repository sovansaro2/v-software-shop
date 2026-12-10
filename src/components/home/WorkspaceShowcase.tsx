import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Product, ProductPlatform } from '../../types/product';
import type { StageIdleTheme } from '../../data/products';
import { MacPreviewStage } from './MacPreviewStage';
import { MacDock } from './MacDock';
import { StarfieldBackground } from '../layout/StarfieldBackground';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

const MacInspectorPanel = lazy(() =>
  import('./MacInspectorPanel').then((mod) => ({
    default: mod.MacInspectorPanel,
  }))
);

type PlatformFilterOption = 'all' | ProductPlatform;

interface WorkspaceShowcaseProps {
  products: Product[];
  idleTheme: StageIdleTheme;
  /** Optional interactive platform segmented filter (e.g. ['all', 'iOS', 'Android']) */
  platformFilters?: PlatformFilterOption[];
}

/**
 * Reusable Softly v2 Fullscreen Interactive Showcase:
 * Shared cleanly between Desktop Software (`កម្មវិធីកុំព្យូទ័រ`) and Mobile Apps (`កម្មវិធីទូរស័ព្ទ`)
 * so both workspaces deliver identical 3D tilt, orbital motion, horizontal Trackpad swipe,
 * physics dock with active dot, and authentic macOS traffic-light Fullscreen details expansion.
 */
export function WorkspaceShowcase({
  products: allProducts,
  idleTheme,
  platformFilters,
}: WorkspaceShowcaseProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedPlatform, setSelectedPlatform] =
    useState<PlatformFilterOption>('all');

  const products = useMemo(() => {
    if (selectedPlatform === 'all') return allProducts;
    return allProducts.filter((p) => p.platforms.includes(selectedPlatform));
  }, [allProducts, selectedPlatform]);

  // Active index controls whether the Right Workspace Panel is open
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // Controls whether the Right Workspace Panel is expanded to fullscreen via the green macOS traffic light
  const [panelExpanded, setPanelExpanded] = useState<boolean>(false);
  // Preview index controls which app is shown in the Center Stage when swiping without opening the panel
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [swipeDirection, setSwipeDirection] = useState<number>(0);

  // Sync `?app=<slug>` query param on arrival (e.g., from Spotlight Search or Product Grid)
  useEffect(() => {
    const appSlug = searchParams.get('app');
    if (!appSlug) return;

    const foundIdx = allProducts.findIndex(
      (p) => p.slug === appSlug || p.id === appSlug
    );
    if (foundIdx !== -1) {
      setSelectedPlatform('all');
      setSwipeDirection(0);
      setActiveIndex(foundIdx);
      setPreviewIndex(foundIdx);
    }
    searchParams.delete('app');
    setSearchParams(searchParams, { replace: true });
  }, [allProducts, searchParams, setSearchParams]);

  // Remembers the last active app index so the right panel animates out cleanly when closing
  const lastActiveRef = useRef<number>(0);
  if (activeIndex !== null && activeIndex < products.length) {
    lastActiveRef.current = activeIndex;
  } else if (lastActiveRef.current >= products.length) {
    lastActiveRef.current = 0;
  }

  const lockedSelectedIndex =
    activeIndex !== null && activeIndex < products.length
      ? activeIndex
      : previewIndex !== null && previewIndex < products.length
        ? previewIndex
        : null;

  // Keep the center 3D hub and main title locked to the selected product once selected;
  // hover previews only apply when nothing is explicitly selected.
  const shownIndex =
    lockedSelectedIndex !== null ? lockedSelectedIndex : hoverIndex;

  const safeShownIndex =
    shownIndex !== null && shownIndex < products.length ? shownIndex : null;

  const shownProduct =
    safeShownIndex === null ? null : products[safeShownIndex] ?? null;

  const panelProduct = products[lastActiveRef.current] ?? products[0];

  const handleClosePanel = useCallback(() => {
    setPanelExpanded(false);
    setActiveIndex(null);
    setPreviewIndex(null);
  }, []);

  const handlePlatformChange = (platform: PlatformFilterOption) => {
    setSelectedPlatform(platform);
    setActiveIndex(null);
    setPanelExpanded(false);
    setPreviewIndex(null);
    setHoverIndex(null);
    setSwipeDirection(0);
  };

  const handlePickIndex = (index: number) => {
    setSwipeDirection(0);
    if (activeIndex === index) {
      setPanelExpanded(false);
      setActiveIndex(null);
      setPreviewIndex(null);
    } else {
      setPreviewIndex(index);
      setActiveIndex(index);
    }
  };

  // Horizontal swipe to next application
  const handleSwipeNext = useCallback(() => {
    if (products.length === 0) return;
    setSwipeDirection(1);
    setHoverIndex(null);

    const currentBase =
      activeIndex !== null
        ? activeIndex
        : previewIndex !== null
        ? previewIndex
        : -1;
    const nextIdx = (currentBase + 1) % products.length;

    setPreviewIndex(nextIdx);
    if (activeIndex !== null) {
      setActiveIndex(nextIdx);
    }
  }, [activeIndex, previewIndex, products.length]);

  // Horizontal swipe to previous application
  const handleSwipePrev = useCallback(() => {
    if (products.length === 0) return;
    setSwipeDirection(-1);
    setHoverIndex(null);

    const currentBase =
      activeIndex !== null
        ? activeIndex
        : previewIndex !== null
        ? previewIndex
        : 0;
    const prevIdx = (currentBase + products.length - 1) % products.length;

    setPreviewIndex(prevIdx);
    if (activeIndex !== null) {
      setActiveIndex(prevIdx);
    }
  }, [activeIndex, previewIndex, products.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (panelExpanded) {
          setPanelExpanded(false);
        } else {
          setActiveIndex(null);
          setPreviewIndex(null);
        }
      } else if (e.key === 'ArrowRight') {
        handleSwipeNext();
      } else if (e.key === 'ArrowLeft') {
        handleSwipePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSwipeNext, handleSwipePrev, panelExpanded]);

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* Pure Luminous Daylight Washes & Interactive Celestial Starfield */}
      <div className="pointer-events-none absolute inset-0">
        <div className="caustic-wash caustic-1" />
        <div className="caustic-wash caustic-2" />
        <div className="caustic-wash caustic-3" />
      </div>
      <StarfieldBackground paused={panelExpanded} />

      {/* Optional Platform Segmented Control (Top-Left, clear of Orbital Rings) */}
      {platformFilters && platformFilters.length > 0 && !panelExpanded && (
        <div
          role="tablist"
          aria-label={t.stage.filterPlatformAria}
          className="glass fixed left-4 top-[52px] z-10 inline-flex items-center gap-1 rounded-xl p-1 select-none"
        >
          {platformFilters.map((os) => {
            const isActive = selectedPlatform === os;
            return (
              <button
                key={os}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handlePlatformChange(os)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[color:var(--ink)] text-[color:var(--ivory)] shadow-sm'
                    : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
                }`}
              >
                {os === 'all' ? t.stage.filterAll : os}
              </button>
            );
          })}
        </div>
      )}

      {/* Center 3D Specular Tilt, Horizontal Trackpad Swipe & 5-App Galaxy Orbital Ring */}
      <MacPreviewStage
        products={products}
        product={shownProduct}
        shownKey={
          safeShownIndex === null
            ? idleTheme.id
            : `${selectedPlatform}-${products[safeShownIndex]?.id ?? safeShownIndex}`
        }
        activeIndex={safeShownIndex}
        selectedIndex={lockedSelectedIndex}
        totalCount={products.length}
        open={activeIndex !== null}
        paused={panelExpanded}
        swipeDirection={swipeDirection}
        idleTheme={idleTheme}
        onSwipeNext={handleSwipeNext}
        onSwipePrev={handleSwipePrev}
        onSelectIndex={handlePickIndex}
        onHoverIndex={(idx) => {
          if (idx !== null) setSwipeDirection(0);
          setHoverIndex(idx);
        }}
        onActivateStage={() => {
          if (safeShownIndex !== null) {
            handlePickIndex(safeShownIndex);
          } else if (products.length > 0) {
            handlePickIndex(0);
          }
        }}
      />

      {/* Right Workspace Active Panel (expands to Fullscreen when the green traffic light is clicked) */}
      {panelProduct && (
        <Suspense fallback={null}>
          <MacInspectorPanel
            product={panelProduct}
            open={activeIndex !== null}
            expanded={panelExpanded}
            onToggleExpand={() => setPanelExpanded((prev) => !prev)}
            onClose={handleClosePanel}
          />
        </Suspense>
      )}

      {/* Bottom Physics-Driven 3D Perspective Glass Shelf Dock */}
      <MacDock
        products={products}
        activeIndex={safeShownIndex}
        open={activeIndex !== null}
        paused={panelExpanded}
        workspaceLabel={
          idleTheme.id === 'softly-mobile-core'
            ? t.stage.dockMobileLabel
            : t.stage.dockDesktopLabel
        }
        onHoverIndex={(idx) => {
          if (idx !== null) setSwipeDirection(0);
          setHoverIndex(idx);
        }}
        onPickIndex={handlePickIndex}
      />
    </div>
  );
}
